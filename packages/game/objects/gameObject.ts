import type { DamageType } from "@survev/shared/gameConfig.ts";
import { BitStream } from "@survev/shared/net/net.ts";
import { objectHeaderBytes, ObjectSerializeFns, ObjectType } from "@survev/shared/net/objectSerializeFns.ts";
import { type AABB, coldet } from "@survev/shared/utils/coldet.ts";
import { assert } from "@survev/shared/utils/util.ts";
import { v2, type Vec2 } from "@survev/shared/utils/v2.ts";
import type { Game } from "../game.ts";
import type { Grid } from "../grid.ts";
import { bitIndex, IdBitset } from "../idBitset.ts";
import type { Airdrop } from "./airdrop.ts";
import type { Building } from "./building.ts";
import type { DeadBody } from "./deadBody.ts";
import type { Decal } from "./decal.ts";
import type { Loot } from "./loot.ts";
import type { Obstacle } from "./obstacle.ts";
import type { Player } from "./player.ts";
import type { Projectile } from "./projectile.ts";
import type { Smoke } from "./smoke.ts";
import type { Structure } from "./structure.ts";

export type GameObject =
    | Player
    | Obstacle
    | Loot
    | DeadBody
    | Building
    | Structure
    | Decal
    | Projectile
    | Smoke
    | Airdrop;

export interface DamageParams {
    amount?: number;
    damageType: DamageType;
    dir: Vec2;
    gameSourceType?: string;
    mapSourceType?: string;
    source?: GameObject;
    killCreditSource?: Player;
    isExplosion?: boolean;
    /**
     * The source weapon that originally triggered the damage
     * Used by potato weapon swaps, gets passed down to e.g explosions
     */
    weaponSourceType?: string;
    /**
     * Multiplier applied to armor reduction
     * Example: 0.85 will reduce 15% of the armor
     */
    armorPenetration?: number;
}

const MAX_ID = 65535;

export class ObjectRegister {
    objects: Array<GameObject | undefined> = [];
    idToObj: Array<GameObject | null> = [];

    idToType = new Uint8Array(MAX_ID);
    // Scan changed slots in objects[] order. Slots stay stable until flush swaps out deletions.
    readonly dirtySlots = new IdBitset(MAX_ID);
    dirtyPart = new Uint8Array(MAX_ID);
    dirtyFull = new Uint8Array(MAX_ID);

    deletedObjs: GameObject[] = [];
    /**
     * ids serializeObjs found dirty; nothing sets dirty flags again before flush, so ClientBarn
     * routes these to the clients that see them
     */
    dirtyIds: number[] = [];
    /** dev builds: how many deletedObjs ClientBarn dropped from the visibility bitsets this sync */
    visibilityPurgedCount = 0;

    idNext = 1;
    freeLists = {} as Record<ObjectType, number[]>;

    constructor(readonly grid: Grid) {
        for (let i = 0; i < MAX_ID; i++) {
            this.idToObj[i] = null;
        }
        grid.idToObj = this.idToObj;

        const preAllocIds = (type: ObjectType, amount: number) => {
            this.freeLists[type] = new Array(amount);
            for (let i = 0; i < amount; i++) {
                const id = this.idNext++;
                this.freeLists[type][i] = id;
            }
        };

        preAllocIds(ObjectType.Player, 128);
        preAllocIds(ObjectType.Loot, 256);
        preAllocIds(ObjectType.DeadBody, 128);
        preAllocIds(ObjectType.Decal, 256);
        preAllocIds(ObjectType.Projectile, 128);
        preAllocIds(ObjectType.Smoke, 64);
        preAllocIds(ObjectType.Airdrop, 64);
    }

    getById(id: number) {
        return this.idToObj[id] ?? undefined;
    }

    allocId(type: ObjectType) {
        let id = 1;
        if (this.idNext < MAX_ID) {
            id = this.idNext++;
        } else {
            const freeList = this.freeLists[type] || [];
            if (freeList.length > 0) {
                id = freeList.shift()!;
            } else {
                assert(false, `Ran out of ids for type ${type}`);
            }
        }
        return id;
    }

    freeId(type: ObjectType, id: number) {
        this.freeLists[type] = this.freeLists[type] || [];
        this.freeLists[type].push(id);
    }

    register(obj: GameObject) {
        const type = obj.__type;
        const id = this.allocId(type);
        obj.__id = id;
        obj.__arrayIdx = this.objects.length;
        obj.init();
        this.objects[obj.__arrayIdx] = obj;
        this.idToObj[id] = obj;
        this.idToType[id] = type;
        this.dirtySlots.add(obj.__arrayIdx);
        this.dirtyPart[id] = 1;
        this.dirtyFull[id] = 1;
        this.grid.addObject(obj);
    }

    private unregister(obj: GameObject) {
        assert(obj.__id > 0);

        const lastObj = this.objects.pop()!;
        if (obj !== lastObj) {
            this.objects[obj.__arrayIdx] = lastObj;
            lastObj.__arrayIdx = obj.__arrayIdx;
        }
        // the grid stores ids; an object updated after destroy() must not leave a stale one behind
        if (obj.__onGrid) this.grid.remove(obj);
        this.idToObj[obj.__id] = null;

        this.freeId(obj.__type, obj.__id);

        this.idToType[obj.__id] = 0;
        this.dirtyPart[obj.__id] = 0;
        this.dirtyFull[obj.__id] = 0;

        obj.__id = 0;
        // @ts-expect-error type is readonly for proper type to object class casting
        obj.__type = ObjectType.Invalid;
    }

    serializeObjs() {
        const dirtyIds = this.dirtyIds;
        dirtyIds.length = 0;
        const words = this.dirtySlots.words;
        const end = (this.objects.length + 31) >>> 5;
        for (let w = 0; w < end; w++) {
            let bits = words[w];
            while (bits !== 0) {
                const bit = bits & -bits;
                bits ^= bit;
                const obj = this.objects[(w << 5) | bitIndex(bit)]!;
                const id = obj.__id;
                if (this.dirtyFull[id]) obj.serializeFull();
                else if (this.dirtyPart[id]) obj.serializePartial();
                else continue; // destroyed before sync
                dirtyIds.push(id);
            }
        }
    }

    flush() {
        /* STRIP_FROM_PROD_SERVER:START */
        // freeing an id a client still has a visibility bit for would let a new object inherit it
        assert(
            this.deletedObjs.length === this.visibilityPurgedCount,
            "objects were deleted after ClientBarn dropped them from the visibility bitsets",
        );
        this.visibilityPurgedCount = 0;
        /* STRIP_FROM_PROD_SERVER:END */
        for (let i = 0; i < this.deletedObjs.length; i++) {
            this.unregister(this.deletedObjs[i]);
        }
        this.deletedObjs.length = 0;
        this.dirtySlots.words.fill(0);
        this.dirtyFull.fill(0);
        this.dirtyPart.fill(0);
    }
}

export abstract class BaseGameObject {
    abstract readonly __type: ObjectType;
    __id!: number;
    __arrayIdx!: number;

    __gridBounds = { min: v2.create(-1, -1), max: v2.create(-1, -1) };
    __onGrid = false;
    abstract bounds: AABB;

    readonly game: Game;

    pos: Vec2;

    abstract layer: number;

    initialized = false;
    partialStream!: BitStream;
    fullStream!: BitStream;

    constructor(game: Game, pos: Vec2) {
        this.game = game;
        game.map.clampToMapBounds(pos);
        this.pos = v2.copy(pos);
    }

    damage(_params: DamageParams): void {}

    init(): void {
        this.initialized = true;

        const sFns = ObjectSerializeFns[this.__type];

        this.partialStream = new BitStream(new ArrayBuffer(objectHeaderBytes + sFns.serializedPartialSize));
        this.fullStream = new BitStream(new ArrayBuffer(sFns.serializedFullSize));
        this.serializeFull();
    }

    serializePartial(): void {
        if (!this.initialized) {
            this.game.logger.warn("object.serialize_uninitialized", { kind: "partial", objType: this.__type });
            return;
        }
        assert(this.__id !== 0 && this.__type !== 0, "Object not registered");

        this.partialStream.index = 0;
        this.partialStream.writeUint8(this.__type);
        this.partialStream.writeUint16(this.__id);

        (
            ObjectSerializeFns[this.__type].serializePart as (
                s: BitStream,
                data: this,
            ) => void
        )(this.partialStream, this);
        this.partialStream.writeAlignToNextByte();
    }

    serializeFull(): void {
        if (!this.initialized) {
            this.game.logger.warn("object.serialize_uninitialized", { kind: "full", objType: this.__type });
            return;
        }
        assert(this.__id !== 0 && this.__type !== 0, "Object not registered");

        this.serializePartial();
        this.fullStream.index = 0;
        (
            ObjectSerializeFns[this.__type].serializeFull as (
                s: BitStream,
                data: this,
            ) => void
        )(this.fullStream, this);
        this.fullStream.writeAlignToNextByte();
    }

    setDirty() {
        const register = this.game.objectRegister;
        register.dirtyFull[this.__id] = 1;
        if (this.__id) register.dirtySlots.add(this.__arrayIdx);
    }

    setPartDirty() {
        const register = this.game.objectRegister;
        register.dirtyPart[this.__id] = 1;
        if (this.__id) register.dirtySlots.add(this.__arrayIdx);
    }

    checkStairs(objs: GameObject[], rad: number): Structure["stairs"][0] | undefined {
        for (let i = 0; i < objs.length; i++) {
            const obj = objs[i];
            if (obj.__type !== ObjectType.Structure) continue;
            const stair = this.checkStructureStairs(obj, rad);
            if (stair) return stair;
        }
        return undefined;
    }

    checkStructureStairs(obj: Structure, rad: number) {
        let onStair = false;
        let finalStair: Structure["stairs"][0] | undefined;

        for (let j = 0; j < obj.stairs.length; j++) {
            const stair = obj.stairs[j];
            if (stair.lootOnly && this.__type !== ObjectType.Loot) continue;

            const collides = coldet.testCircleAabb(
                this.pos,
                rad,
                stair.collision.min,
                stair.collision.max,
            );

            if (collides) {
                const downCollision = coldet.intersectAabbCircle(
                    stair.downAabb.min,
                    stair.downAabb.max,
                    this.pos,
                    rad,
                );

                const upCollision = coldet.intersectAabbCircle(
                    stair.upAabb.min,
                    stair.upAabb.max,
                    this.pos,
                    rad,
                );

                if (upCollision && downCollision) {
                    this.layer = upCollision.pen > downCollision.pen ? 2 : 3;
                } else if (downCollision) {
                    this.layer = 3;
                } else if (upCollision) {
                    this.layer = 2;
                }

                onStair = true;
                finalStair = stair;
                break;
            }
        }
        if (!onStair) {
            if (this.layer === 2) this.layer = 0;
            if (this.layer === 3) this.layer = 1;
        }

        return finalStair;
    }

    destroyed = false;
    destroy() {
        if (this.destroyed) {
            this.game.logger.warn("object.destroy_twice", { objType: this.__type });
            return;
        }
        this.game.grid.remove(this as unknown as GameObject);
        this.game.objectRegister.deletedObjs.push(this as unknown as GameObject);
        this.game.objectRegister.dirtyPart[this.__id] = 0;
        this.game.objectRegister.dirtyFull[this.__id] = 0;
        this.destroyed = true;
    }
}
