import type { EmoteDef } from "@survev/shared/defs/gameObjects/emoteDefs.ts";
import { GameObjectDefs } from "@survev/shared/defs/register.ts";
import { GameConfig } from "@survev/shared/gameConfig.ts";
import * as net from "@survev/shared/net/net.ts";
import { ObjectType } from "@survev/shared/net/objectSerializeFns.ts";
import { SpectateAction } from "@survev/shared/net/spectateMsg.ts";
import type { Emote } from "@survev/shared/net/updateMsg.ts";
import type { GameWsDisconnectReason } from "@survev/shared/types/api.ts";
import { coldet } from "@survev/shared/utils/coldet.ts";
import { collider } from "@survev/shared/utils/collider.ts";
import { math } from "@survev/shared/utils/math.ts";
import { util } from "@survev/shared/utils/util.ts";
import { v2 } from "@survev/shared/utils/v2.ts";

import type { Game, JoinTokenData, SpectateTokenData } from "./game.ts";
import { IdBitset } from "./idBitset.ts";
import type { View } from "./interest.ts";
import type { GameObject } from "./objects/gameObject.ts";
import type { MapIndicator } from "./objects/mapIndicator.ts";
import type { Player } from "./objects/player.ts";
import type { ClientSocket } from "./socket.ts";

export class ClientBarn {
    clients: Client[] = [];

    /**
     * All msgs created this tick that will be sent to all players
     * cached in a single stream
     */
    msgsToSend = new net.MsgStream(new ArrayBuffer(4096));

    game: Game;
    constructor(game: Game) {
        this.game = game;
    }

    update(dt: number) {
        for (let i = 0; i < this.clients.length; i++) {
            this.clients[i].update(dt);
        }
    }

    sendMsgs() {
        // hand each client's view the dirty objects it covers, before any update is built
        this.game.grid.interest.routeDirty(this.game.objectRegister.dirtyIds);

        for (let i = 0; i < this.clients.length; i++) {
            const client = this.clients[i];
            if (client.socket.closed()) continue;
            client.sendMsgs();
        }

        // ObjectRegister.flush frees the ids of this tick's deleted objects right after this sync,
        // and a freed id can be reused by a new object; drop them from every visibility bitset first
        const deletedObjs = this.game.objectRegister.deletedObjs;
        /* STRIP_FROM_PROD_SERVER:START */
        this.game.objectRegister.visibilityPurgedCount = deletedObjs.length;
        /* STRIP_FROM_PROD_SERVER:END */
        if (deletedObjs.length === 0) return;
        for (let i = 0; i < this.clients.length; i++) {
            this.clients[i].forgetDeletedObjs(deletedObjs);
        }
    }

    flush() {
        this.msgsToSend.stream.index = 0;
    }

    addClientWithPlayer(socket: ClientSocket<Client>, joinData: JoinTokenData, joinMsg: net.JoinMsg) {
        if (this.game.options.rateLimitsEnabled) {
            const count = this.clients.filter(
                (c) => {
                    return c.ip === socket.ip()
                        || c.findGameIp == joinData.findGameIp
                        || (joinData.userId !== null && c.userId === joinData.userId);
                },
            );
            if (count.length >= 5) {
                socket.close("rate_limited");
                return;
            }
        }

        const client = new Client(this.game, socket, joinData.userId, joinData.findGameIp);
        this.clients.push(client);

        const player = this.game.playerBarn.addPlayer(client, joinMsg, joinData);
        client.player = player;

        return client;
    }

    addSpectatorClient(socket: ClientSocket<Client>, specData: SpectateTokenData) {
        const player = this.game.objectRegister.getById(specData.playerId);

        if (!player || player.__type !== ObjectType.Player || player.dead) {
            socket.close("player_not_found");
            return;
        }

        const client = new Client(this.game, socket, null, "");
        this.clients.push(client);

        client.specAnon = specData.specAnon;
        client.noSpecCooldown = specData.noSpecCooldown;
        client.spectating = player;

        return client;
    }

    deserializeMsg(buff: ArrayBuffer): {
        type: net.MsgType;
        msg: net.AbstractMsg | undefined;
        error?: GameWsDisconnectReason;
    } {
        const msgStream = new net.MsgStream(buff);
        const stream = msgStream.stream;

        const type = msgStream.deserializeMsgType();

        let msg:
            | net.JoinMsg
            | net.InputMsg
            | net.EmoteMsg
            | net.DropItemMsg
            | net.SpectateMsg
            | net.PerkModeRoleSelectMsg
            | net.EditMsg
            | undefined = undefined;

        switch (type) {
            case net.MsgType.Join: {
                // read protocol version outside of JoinMsg
                // reason: if theres a protocol change in JoinMsg it will fail to deserialize the entire msg
                // and won't give the proper invalid-protocol error
                // so we read it before deserializing the msg to avoid it throwing and giving the wrong error

                const oldIdx = stream.index;
                const protocol = stream.readUint32();

                if (protocol !== GameConfig.protocolVersion) {
                    return {
                        type: net.MsgType.Join,
                        msg: undefined,
                        error: "invalid_protocol",
                    };
                }
                stream.index = oldIdx;

                msg = new net.JoinMsg();
                msg.deserialize(stream);
                break;
            }
            case net.MsgType.Input: {
                msg = new net.InputMsg();
                msg.deserialize(stream);
                break;
            }
            case net.MsgType.Emote:
                msg = new net.EmoteMsg();
                msg.deserialize(stream);
                break;
            case net.MsgType.DropItem:
                msg = new net.DropItemMsg();
                msg.deserialize(stream);
                break;
            case net.MsgType.Spectate:
                msg = new net.SpectateMsg();
                msg.deserialize(stream);
                break;
            case net.MsgType.PerkModeRoleSelect:
                msg = new net.PerkModeRoleSelectMsg();
                msg.deserialize(stream);
                break;
            case net.MsgType.Edit:
                if (!this.game.options.debug.allowEditMsg) break;
                msg = new net.EditMsg();
                msg.deserialize(stream);
                break;
        }

        return {
            type,
            msg,
        };
    }

    handleMsg(buff: ArrayBuffer, socket: ClientSocket<Client>) {
        let client = socket.getUserData();

        let msg: net.AbstractMsg | undefined = undefined;
        let type = net.MsgType.None;
        let error: GameWsDisconnectReason | undefined;

        try {
            const deserialized = this.deserializeMsg(buff);
            msg = deserialized.msg;
            type = deserialized.type;
            error = deserialized.error;
        } catch (err) {
            this.game.logger.error("ws.deserialize_failed", {
                err,
                // first bytes only, enough to identify the message
                buffer: [...new Uint8Array(buff.slice(0, 255))],
            });
            socket.close("invalid_packet");
            return;
        }

        if (error) {
            this.game.logger.warn("ws.packet_error", { error });
            socket.close(error);
            return;
        }

        if (!msg) return;

        if (type === net.MsgType.Join && !client) {
            const joinMsg = msg as net.JoinMsg;

            const joinData = this.game.joinTokens.get(joinMsg.joinToken);
            if (!joinData || joinData.expiresAt < Date.now()) {
                this.game.logger.info("ws.join_token_invalid");
                socket.close("invalid_token");
                if (joinData) {
                    this.game.joinTokens.delete(joinMsg.joinToken);
                }
                return;
            }

            if (joinData) {
                if (joinData.type === "join") {
                    client = this.game.clientBarn.addClientWithPlayer(socket, joinData.data, joinMsg);
                    this.game.joinTokens.delete(joinMsg.joinToken);
                } else {
                    client = this.game.clientBarn.addSpectatorClient(socket, joinData.data);
                }
            }

            return;
        }

        if (!client) {
            this.game.logger.warn("ws.no_client_no_join");
            socket.close("invalid_packet");
            return;
        }

        if (socket.closed()) {
            return;
        }
        client.handleMsg(type, msg);
    }

    handleSocketClose(socket: ClientSocket<Client>) {
        const client = socket.getUserData();
        if (!client) return;
        client.spectating = undefined;
        client.disconnected = true;
        util.removeFrom(this.clients, client);
        this.game.grid.interest.removeView(client.view);

        if (!client.player) return;
        const player = client.player;
        this.game.logger.info("player.leave", {
            playerId: player.__id,
            durationMs: Date.now() - player.joinedAt,
            dead: player.dead,
            kills: player.kills,
        });

        // reset direction and movement
        player.dirNew = v2.create(1, 0);
        player.moveLeft = false;
        player.moveRight = false;
        player.moveUp = false;
        player.moveDown = false;
        player.shootHold = false;
        player.touchMoveActive = false;

        player.setPartDirty();
        player.group?.checkPlayers();
        player.setGroupStatuses();
        player.questManager.flushProgress();

        if (player.canDespawn()) {
            player.game.playerBarn.removePlayer(player);
        }
    }

    broadcastMsg(type: net.MsgType, msg: net.Msg) {
        this.msgsToSend.serializeMsg(type, msg);
    }
}

// Even setting an empty array's length to zero can be costly on a per-client hot path.
function clearList(items: unknown[]) {
    if (items.length !== 0) items.length = 0;
}

export class Client {
    game: Game;
    socket: ClientSocket<Client>;

    disconnected = false;

    userId: string | null = null;
    ip: string;
    // see comment on apps/api/src/db/schema.ts
    // about logging find_game IP's
    findGameIp: string;

    lastPlayerId = 0;
    player?: Player = undefined;

    /** true when player starts spectating new player, only stays true for that given tick */
    startedSpectating: boolean = false;

    private _spectating?: Player;

    get spectating(): Player | undefined {
        return this._spectating;
    }

    set spectating(player: Player | undefined) {
        if (player && player === this.player) {
            throw new Error(
                `Player ${player.name} tried spectate themselves (how tf did this happen?)`,
            );
        }
        if (this._spectating === player) return;

        if (this._spectating) {
            this._spectating.spectators.delete(this);
            this._spectating.recalculateSpectatorCount();
        }
        if (player) {
            player.spectators.add(this);
            player.recalculateSpectatorCount();
        }

        this._spectating = player;
        this.startedSpectating = true;
    }

    private _specCooldown = 0;
    private _specAction = SpectateAction.None;
    specAnon = false;
    noSpecCooldown = false;

    spectateNewPlayerTicker = 0;

    private _firstUpdate = true;
    /** objects visible at the last sync, as a bitset over object ids */
    readonly visibleObjects: IdBitset;
    /** the grid cells this client's camera covered at the last sync, and what changed since */
    readonly view: View;
    /** id of the active player at the last sync, visible even when it's off camera */
    private _forcedId = 0;
    /**
     * visible objects that got unregistered (__id is now 0) before this client synced again,
     * only possible when sendMsgs returned early or for a destroyed active player
     */
    private _deadVisibleObjs: GameObject[] = [];
    visibleMapIndicators = new Set<MapIndicator>();

    // zoom used for the area in which the server will send objects to the client
    private _cullingZoom = GameConfig.scopeZoomRadius.desktop["1xscope"];

    portrait = false;
    private _cullingPortrait = false;
    private _cullingPortraitTicker = 0;

    msgStream = new net.MsgStream(new ArrayBuffer(65536));
    private readonly updateMsg = new net.UpdateMsg();
    private readonly viewBounds = collider.createAabb(v2.create(0), v2.create(0));
    msgsToSend: Array<{ type: number; msg: net.Msg }> = [];

    ack = 0;

    constructor(
        game: Game,
        socket: ClientSocket<Client>,
        userId: string | null,
        findGameIp: string,
    ) {
        this.userId = userId;
        this.ip = socket.ip();
        this.findGameIp = findGameIp;
        this.game = game;
        this.visibleObjects = new IdBitset(game.objectRegister.idToType.length);
        this.view = game.grid.interest.addView();
        socket.setUserData(this);
        this.socket = socket as ClientSocket<Client>;
    }

    sendMsg(type: net.MsgType, msg: net.AbstractMsg): void {
        this.msgsToSend.push({ type, msg });
    }

    sendInstantMsg(type: net.MsgType, msg: net.AbstractMsg, bytes = 128): void {
        const stream = new net.MsgStream(new ArrayBuffer(bytes));
        stream.serializeMsg(type, msg);
        this.sendData(stream.getBuffer());
    }

    sendData(buffer: Uint8Array<ArrayBuffer>): void {
        this.socket.send(buffer);
    }

    disconnect(reason?: GameWsDisconnectReason) {
        this.socket.close(reason);
    }

    update(dt: number) {
        if (this.spectating) {
            let newPlayerToSpectate: Player | undefined = undefined;

            // switch to a new spectator after 2 seconds if the player we are spectating has died
            // but don't do it if we are spectating a teammate and our entire team has died
            // since we need to show the "team eliminated" screen in the client, and switching will hide it
            const ourTeam = this.player?.team || this.player?.group;
            const spectatingTeam = this.spectating.team || this.spectating.group;
            const noAutoSwitch = ourTeam && spectatingTeam && ourTeam.id === spectatingTeam.id
                && ourTeam.allDeadOrDisconnected;

            if (this.spectating.dead && !noAutoSwitch && !this.game.over) {
                this.spectateNewPlayerTicker += dt;
                if (this.spectateNewPlayerTicker > 2) {
                    newPlayerToSpectate = this.getNewPlayerToSpectate();
                    this.spectateNewPlayerTicker = 0;
                }
            } else {
                this.spectateNewPlayerTicker = 0;
            }

            // spectate prev/next keybind logic
            this._specCooldown -= dt;
            if (this._specCooldown <= 0 && this._specAction !== SpectateAction.None) {
                const nextOrPrev = this._specAction === SpectateAction.Next ? +1 : -1;
                const spectatablePlayers = this.getSpectablePlayers(true);

                newPlayerToSpectate = util.wrappedArrayIndex(
                    spectatablePlayers,
                    spectatablePlayers.indexOf(this.spectating!) + nextOrPrev,
                );

                // when spectating teammates we can have a lower cooldown
                // since it cant be abused to know players positions
                this._specCooldown = this.getSpectateCooldown();
                this._specAction = SpectateAction.None;
            }

            if (newPlayerToSpectate) {
                this.spectating = newPlayerToSpectate;
            }
        }

        const targetZoom = this.spectating?.zoom ?? this.player?.zoom ?? 1;

        // lerp towards the target zoom
        if (math.eqAbs(this._cullingZoom, targetZoom, 0.1)) {
            this._cullingZoom = targetZoom;
        } else {
            this._cullingZoom = math.lerp(dt * 4, this._cullingZoom, targetZoom);
        }

        if (this.portrait !== this._cullingPortrait) {
            this._cullingPortraitTicker -= dt;
            if (this._cullingPortraitTicker <= 0) {
                this._cullingPortrait = this.portrait;
            }
        }
    }

    sendMsgs(): void {
        const msgStream = this.msgStream;
        const game = this.game;
        const playerBarn = game.playerBarn;
        msgStream.stream.index = 0;

        const player = this.spectating ?? this.player;
        if (!player) return;

        if (this._firstUpdate) {
            const joinedMsg = new net.JoinedMsg();
            joinedMsg.teamMode = this.game.teamMode;
            joinedMsg.playerId = this.player?.__id ?? 0;
            joinedMsg.started = game.started;
            joinedMsg.teamMode = game.teamMode;
            joinedMsg.fx = game.currentFx();
            if (this.player) {
                joinedMsg.emotes = this.player.loadout.emotes;
            }
            msgStream.serializeMsg(net.MsgType.Joined, joinedMsg);

            const mapStream = game.map.mapStream.stream;

            msgStream.stream.writeBytes(mapStream, 0, mapStream.byteIndex);
        }

        if (playerBarn.aliveCountDirty || this._firstUpdate) {
            const aliveMsg = new net.AliveCountsMsg();
            this.game.modeManager.updateAliveCounts(aliveMsg.teamAliveCounts);
            msgStream.serializeMsg(net.MsgType.AliveCounts, aliveMsg);
        }

        // Reuse the outgoing lists. playerInfos and deletedPlayerIds are borrowed
        // from PlayerBarn and replaced below, never cleared by an individual client.
        const updateMsg = this.updateMsg;
        clearList(updateMsg.delObjIds);
        clearList(updateMsg.fullObjects);
        clearList(updateMsg.partObjects);
        clearList(updateMsg.emotes);
        clearList(updateMsg.bullets);
        clearList(updateMsg.explosions);
        clearList(updateMsg.planes);
        clearList(updateMsg.airstrikeZones);
        clearList(updateMsg.mapIndicators);
        updateMsg.ack = this.ack;
        updateMsg.gasDirty = game.gas.dirty || this._firstUpdate;
        updateMsg.gasData = game.gas;
        updateMsg.gasTDirty = game.gas.timeDirty || this._firstUpdate;
        updateMsg.gasT = game.gas.gasT;

        // Mirror the client's 16:9 aspect ratio, swapping axes in portrait.
        const radius = this._cullingZoom + 4;
        const shortSide = radius / (16 / 9);
        const width = this._cullingPortrait ? shortSide : radius;
        const height = this._cullingPortrait ? radius : shortSide;
        const rect = this.viewBounds;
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
        // client crashes if active player is not visible
        // so make sure its always added to visible objects: settle it every sync, with the
        // previous one when it changes, so that one goes once it's off camera
        const playerId = player.__id;
        if (playerId !== this._forcedId) {
            if (this._forcedId !== 0) view.markChanged(this._forcedId);
            this._forcedId = playerId;
        }
        if (playerId !== 0) view.markChanged(playerId);

        const deadVisible = this._deadVisibleObjs;
        // objects this client saw that got unregistered (id now 0) before it synced again: sent the
        // way upstream's Set diff sends them (delete id 0, or full/part if it's the active player)
        if (deadVisible.length > 0 || playerId === 0) {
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
            if (playerId === 0) {
                if (!playerWasVisible) fullObjects.push(player);
                deadVisible.push(player);
            }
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
        clearList(changedIds);

        updateMsg.activePlayerId = player.__id;
        if (this.startedSpectating) {
            updateMsg.activePlayerIdDirty = true;

            // build the active player data object manually
            // To avoid setting the spectating player fields to dirty
            updateMsg.activePlayerData = {
                healthDirty: true,
                health: player.health,
                boostDirty: true,
                boost: player.boost,
                zoomDirty: true,
                zoom: player.zoom,
                actionDirty: true,
                action: player.action,
                inventoryDirty: true,
                inventory: player.inventory,
                scope: player.scope,
                weapsDirty: true,
                curWeapIdx: player.curWeapIdx,
                weapons: player.weapons,
                spectatorCountDirty: true,
                spectatorCount: player.spectatorCount,
            };
            this.startedSpectating = false;
        } else {
            updateMsg.activePlayerIdDirty = player.__id !== this.lastPlayerId;
            updateMsg.activePlayerData = player;
        }
        this.lastPlayerId = player.__id;

        updateMsg.playerInfos = this._firstUpdate
            ? playerBarn.players
            : playerBarn.newPlayers;

        updateMsg.deletedPlayerIds = playerBarn.deletedPlayers;

        updateMsg.playerStatusDirty = playerBarn.playerStatusTicker > playerBarn.playerStatusRate
            || (!!player.group && updateMsg.activePlayerIdDirty);
        if (updateMsg.playerStatusDirty) {
            updateMsg.playerStatus = player.getPlayerStatus();
        }

        updateMsg.groupStatusDirty = false;
        if (player.group && (player.groupStatusDirty || updateMsg.activePlayerIdDirty)) {
            updateMsg.groupStatusDirty = true;
            clearList(updateMsg.groupStatus);
            for (const p of player.group.players) {
                updateMsg.groupStatus.push({
                    health: p.health,
                    disconnected: p.disconnected,
                });
            }
        }

        const shouldSendEmote = (emote: Emote) => {
            const emotePlayer = game.objectRegister.getById(emote.playerId) as
                | Player
                | undefined;

            const emoteDef = GameObjectDefs.typeToDef(emote.type);

            if (emotePlayer) {
                if (!emote.isPing && !this.visibleObjects.has(emotePlayer.__id)) {
                    return false;
                }

                // regular emotes: always send if visible
                if (!emote.isPing && !(emoteDef as EmoteDef).teamOnly) {
                    return true;
                }

                // part of the same group
                if (emotePlayer?.groupId === player.groupId) {
                    return true;
                }

                // part of the same team
                if (emotePlayer?.teamId === player.teamId && !emote.isPing) {
                    return true;
                }

                // faction team leader
                if (
                    (emotePlayer.role === "leader"
                        || emotePlayer.role === "captain"
                        || emotePlayer.role === "last_man")
                    && emotePlayer.teamId === player.teamId
                ) {
                    return true;
                }
            }

            // always send map events pings
            if (emote.isPing && emoteDef.type === "ping" && emoteDef.mapEvent) {
                return true;
            }

            return false;
        };

        for (let i = 0; i < playerBarn.emotes.length; i++) {
            const emote = playerBarn.emotes[i];
            if (shouldSendEmote(emote)) {
                updateMsg.emotes.push(emote);
            }
        }

        const extendedRadius = 1.1 * radius;
        const radiusSquared = extendedRadius * extendedRadius;

        const bullets = game.bulletBarn.newBullets;
        for (let i = 0; i < bullets.length; i++) {
            const bullet = bullets[i];
            if (
                v2.lengthSqr(v2.sub(bullet.pos, player.pos)) < radiusSquared
                || v2.lengthSqr(v2.sub(bullet.clientEndPos, player.pos)) < radiusSquared
                || coldet.intersectSegmentCircle(
                    bullet.pos,
                    bullet.clientEndPos,
                    player.pos,
                    extendedRadius,
                )
            ) {
                updateMsg.bullets.push(bullet);
            }
        }

        for (let i = 0; i < game.explosionBarn.newExplosions.length; i++) {
            const explosion = game.explosionBarn.newExplosions[i];
            const rad = explosion.rad + extendedRadius;
            if (v2.lengthSqr(v2.sub(explosion.pos, player.pos)) < rad * rad) {
                updateMsg.explosions.push(explosion);
            }
        }

        const planes = this.game.planeBarn.planes;
        for (let i = 0; i < planes.length; i++) {
            const plane = planes[i];
            if (
                coldet.testCircleAabb(plane.pos, plane.rad, rect.min, rect.max)
                && coldet.testPointAabb(
                    plane.pos,
                    this.game.planeBarn.planeBounds.min,
                    this.game.planeBarn.planeBounds.max,
                )
            ) {
                updateMsg.planes.push(plane);
            }
        }
        const newAirstrikeZones = this.game.planeBarn.newAirstrikeZones;
        for (let i = 0; i < newAirstrikeZones.length; i++) {
            const zone = newAirstrikeZones[i];
            updateMsg.airstrikeZones.push(zone);
        }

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

        updateMsg.killLeaderDirty = playerBarn.killLeaderDirty || this._firstUpdate;
        if (updateMsg.killLeaderDirty) {
            updateMsg.killLeaderId = playerBarn.killLeader?.__id ?? 0;
            updateMsg.killLeaderKills = playerBarn.killLeader?.kills ?? 0;
        }

        msgStream.serializeMsg(net.MsgType.Update, updateMsg);

        for (let i = 0; i < this.msgsToSend.length; i++) {
            const msg = this.msgsToSend[i];
            msgStream.serializeMsg(msg.type, msg.msg);
        }

        clearList(this.msgsToSend);

        const globalMsgStream = this.game.clientBarn.msgsToSend.stream;
        if (globalMsgStream.byteIndex > 0) {
            msgStream.stream.writeBytes(globalMsgStream, 0, globalMsgStream.byteIndex);
        }

        this.sendData(msgStream.getBuffer());
        this._firstUpdate = false;
    }

    /** objs are about to be unregistered and their ids freed */
    forgetDeletedObjs(objs: GameObject[]) {
        const visible = this.visibleObjects;
        for (let i = 0; i < objs.length; i++) {
            const id = objs[i].__id;
            if (visible.has(id)) {
                visible.delete(id);
                this._deadVisibleObjs.push(objs[i]);
            }
        }
    }

    handleMsg(type: net.MsgType, msg: net.Msg) {
        const player = this.player;
        switch (type) {
            case net.MsgType.Input: {
                const imsg = msg as net.InputMsg;
                if (this.portrait != imsg.portrait) {
                    this._cullingPortraitTicker = 0.5;
                }
                this.portrait = imsg.portrait;

                this.ack = imsg.seq;

                if (!player) break;
                player.handleInput(imsg);
                break;
            }
            case net.MsgType.Emote: {
                if (!player) break;

                player.emoteFromMsg(msg as net.EmoteMsg);
                break;
            }
            case net.MsgType.DropItem: {
                if (!player) break;

                player.dropItem(msg as net.DropItemMsg);
                break;
            }
            case net.MsgType.Spectate: {
                this.handleSpectateMsg(msg as net.SpectateMsg);
                break;
            }
            case net.MsgType.PerkModeRoleSelect: {
                if (!player) break;
                player.roleSelect((msg as net.PerkModeRoleSelectMsg).role);
                break;
            }
            case net.MsgType.Edit: {
                if (!player) break;
                player.processEditMsg(msg as net.EditMsg);
                break;
            }
        }
    }

    getSpectateCooldown() {
        if (this.noSpecCooldown) return 0;

        return this.shouldSpectateTeam() ? 0.1 : 1;
    }

    shouldSpectateTeam() {
        if (!this.player) return false;

        const team = this.player.team || this.player.group;
        if (!team) return false;

        return !team.allDeadOrDisconnected;
    }

    getSpectablePlayers(includeCurrent = false): Player[] {
        // we want to include the player we are currently spectating
        // even if they are dead, we only switch to a new player after 2 seconds
        // and not including it in the list will mess up the index for prev/next keybinds
        const shouldSpectate = (p: Player) => {
            if (includeCurrent && p === this.spectating) return true;
            return !p.dead;
        };

        if (this.shouldSpectateTeam()) {
            const team = this.player!.team ?? this.player!.group!;

            const groupId = this.player!.groupId;
            // put our group first, then sort others by their own group
            // so on faction mode we start spectating our own group first
            return team.players.filter(shouldSpectate).toSorted((a, b) => {
                if (a.groupId === b.groupId) {
                    return a.matchDataId - b.matchDataId;
                }

                if (a.groupId === groupId) return -Infinity;
                if (b.groupId === groupId) return Infinity;

                return a.groupId - b.groupId;
            });
        } else if (!this.game.isTeamMode) {
            return this.game.playerBarn.players.filter(shouldSpectate).toSorted((a, b) => {
                if (a.groupId === b.groupId) {
                    return a.matchDataId - b.matchDataId;
                }
                return a.groupId - b.groupId;
            });
        } else {
            return this.game.playerBarn.players.filter(shouldSpectate);
        }
    }

    getNewPlayerToSpectate(): Player {
        const spectateTeam = this.shouldSpectateTeam();
        let killer: Player | undefined = undefined;
        const player = this.spectating || this.player;
        if (player && !spectateTeam) {
            killer = player.getAliveKiller();
        }
        if (killer) return killer;
        return this.getSpectablePlayers()[0];
    }

    handleSpectateMsg(spectateMsg: net.SpectateMsg): void {
        if (this.player && !this.player.dead) return;

        switch (spectateMsg.action) {
            case SpectateAction.Begin:
                if (this.spectating && !this.spectating.dead) break;
                this.spectating = this.getNewPlayerToSpectate();
                break;
            case SpectateAction.Next:
            case SpectateAction.Prev:
                this._specAction = spectateMsg.action;
                break;
        }
    }
}
