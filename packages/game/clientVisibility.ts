import { GameConfig } from "@survev/shared/gameConfig.ts";
import type { UpdateMsg } from "@survev/shared/net/updateMsg.ts";
import { collider } from "@survev/shared/utils/collider.ts";
import { math } from "@survev/shared/utils/math.ts";
import { v2 } from "@survev/shared/utils/v2.ts";
import type { Game } from "./game.ts";
import { IdBitset } from "./idBitset.ts";
import type { View } from "./interest.ts";
import type { GameObject } from "./objects/gameObject.ts";
import type { MapIndicator } from "./objects/mapIndicator.ts";
import type { Player } from "./objects/player.ts";

/** Owns a client's camera and the difference between its current and last sent view. */
export class ClientVisibility {
    readonly bounds = collider.createAabb(v2.create(0), v2.create(0));
    /** objects visible at the last sync, as a bitset over object ids */
    private readonly visibleObjects: IdBitset;
    /** the grid cells this client's camera covered at the last sync, and what changed since */
    private readonly view: View;
    /** id of the active player at the last sync, visible even when it's off camera */
    private forcedId = 0;
    /**
     * visible objects that got unregistered (__id is now 0) before this client synced again,
     * only possible when sendMsgs returned early or for a destroyed active player
     */
    private readonly removedObjects: GameObject[] = [];
    private readonly visibleMapIndicators = new Set<MapIndicator>();

    // zoom used for the area in which the server will send objects to the client
    private zoom = GameConfig.scopeZoomRadius.desktop["1xscope"];

    private portrait = false;
    private cameraPortrait = false;
    private portraitDelay = 0;

    constructor(private readonly game: Game) {
        this.visibleObjects = new IdBitset(game.objectRegister.idToType.length);
        this.view = game.grid.interest.addView();
    }

    dispose() {
        this.game.grid.interest.removeView(this.view);
    }

    sees(id: number) {
        return this.visibleObjects.has(id);
    }

    setPortrait(portrait: boolean) {
        if (this.portrait !== portrait) {
            this.portraitDelay = 0.5;
            this.portrait = portrait;
        }
    }

    update(dt: number, targetZoom: number) {
        // lerp towards the target zoom
        if (math.eqAbs(this.zoom, targetZoom, 0.1)) {
            this.zoom = targetZoom;
        } else {
            this.zoom = math.lerp(dt * 4, this.zoom, targetZoom);
        }

        if (this.portrait !== this.cameraPortrait) {
            this.portraitDelay -= dt;
            if (this.portraitDelay <= 0) {
                this.cameraPortrait = this.portrait;
            }
        }
    }

    collect(player: Player, updateMsg: UpdateMsg) {
        const game = this.game;
        // Mirror the client's 16:9 aspect ratio, swapping axes in portrait.
        const radius = this.zoom + 4;
        const shortSide = radius / (16 / 9);
        const width = this.cameraPortrait ? shortSide : radius;
        const height = this.cameraPortrait ? radius : shortSide;
        const rect = this.bounds;
        rect.min.x = player.pos.x - width;
        rect.min.y = player.pos.y - height;
        rect.max.x = player.pos.x + width;
        rect.max.y = player.pos.y + height;

        const objectRegister = game.objectRegister;
        const { idToObj, dirtyFull, dirtyPart } = objectRegister;
        const { delObjIds, fullObjects, partObjects } = updateMsg;

        const visible = this.visibleObjects;
        const view = this.view;
        game.grid.interest.setView(view, rect);
        // The client needs its active player even off camera. Recheck the old target
        // when spectating changes so it can leave the visible set.
        const playerId = player.__id;
        if (playerId !== this.forcedId) {
            if (this.forcedId !== 0) view.markChanged(this.forcedId);
            this.forcedId = playerId;
        }
        if (playerId !== 0) view.markChanged(playerId);

        if (this.removedObjects.length || playerId === 0) {
            this.collectRemoved(player, updateMsg);
        }

        // dirty objects it kept seeing; the changed ones are settled below
        const changed = view.changed;
        const dirtyIds = view.dirtyIds;
        for (let i = 0; i < dirtyIds.length; i++) {
            const id = dirtyIds[i];
            if (changed.has(id)) continue;
            if (dirtyFull[id]) {
                fullObjects.push(idToObj[id]!);
            } else {
                partObjects.push(idToObj[id]!);
            }
        }

        // objects it may have started or stopped seeing since the last sync: new ones and fully
        // dirty ones in full, partially dirty ones in part
        const changedIds = view.changedIds;
        for (let i = 0; i < changedIds.length; i++) {
            const id = changedIds[i];
            changed.delete(id);
            if (id === playerId || view.sees(id)) {
                if (!visible.has(id)) {
                    visible.add(id);
                    fullObjects.push(idToObj[id]!);
                } else if (dirtyFull[id]) {
                    fullObjects.push(idToObj[id]!);
                } else if (dirtyPart[id]) {
                    partObjects.push(idToObj[id]!);
                }
            } else if (visible.has(id)) {
                visible.delete(id);
                delObjIds.push(id);
            }
        }
        if (changedIds.length) changedIds.length = 0;

        const indicators = this.game.mapIndicatorBarn.mapIndicators;
        for (let i = 0; i < indicators.length; i++) {
            const indicator = indicators[i];
            if (indicator.dirty || !this.visibleMapIndicators.has(indicator)) {
                updateMsg.mapIndicators.push(indicator);
                this.visibleMapIndicators.add(indicator);
            }
            if (indicator.dead) {
                this.visibleMapIndicators.delete(indicator);
            }
        }
        return radius;
    }

    // A client that skipped a sync can still know objects whose ids have been freed.
    // Preserve the id-zero update for a destroyed player who is still being watched.
    private collectRemoved(player: Player, updateMsg: UpdateMsg) {
        const { dirtyFull, dirtyPart } = this.game.objectRegister;
        const { fullObjects, partObjects, delObjIds } = updateMsg;
        const deadVisible = this.removedObjects;
        let playerWasVisible = false;
        for (let i = 0; i < deadVisible.length; i++) {
            const obj = deadVisible[i];
            if (obj === player) {
                playerWasVisible = true;
                if (dirtyFull[0]) {
                    fullObjects.push(obj);
                } else if (dirtyPart[0]) {
                    partObjects.push(obj);
                }
            } else {
                delObjIds.push(obj.__id);
            }
        }
        deadVisible.length = 0;
        if (player.__id === 0) {
            if (!playerWasVisible) fullObjects.push(player);
            deadVisible.push(player);
        }
    }

    /** objs are about to be unregistered and their ids freed */
    forgetDeletedObjs(objs: GameObject[]) {
        const visible = this.visibleObjects;
        for (let i = 0; i < objs.length; i++) {
            const id = objs[i].__id;
            if (visible.has(id)) {
                visible.delete(id);
                this.removedObjects.push(objs[i]);
            }
        }
    }
}
