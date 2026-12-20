import { ObjectType } from "@survev/shared/net/objectSerializeFns.ts";
import type { AABB, Collider } from "@survev/shared/utils/coldet.ts";
import { collider } from "@survev/shared/utils/collider.ts";
import { math } from "@survev/shared/utils/math.ts";
import { v2, type Vec2 } from "@survev/shared/utils/v2.ts";
import { bitIndex } from "./idBitset.ts";
import { Interest } from "./interest.ts";
import type { Loot } from "./objects/loot.ts";

interface GameObject {
    __id: number;
    __type?: ObjectType;
    __gridBounds: { min: Vec2; max: Vec2 };
    __onGrid: boolean;
    bounds: AABB;
    pos: Vec2;
}

/** Cell coverage and last observed grid revision for one caller's circle query. */
export class CircleQuery {
    minX = -1;
    minY = -1;
    maxX = -1;
    maxY = -1;
    revision = 0;
}

/** one past the largest object id ObjectRegister hands out */
const ID_LIMIT = 65536;
const EMPTY_IDS: readonly number[] = [];

/**
 * A Grid to filter collision detection of game objects
 *
 * Each cell is an insertion-ordered array of object ids, kept in the order a Set of the objects
 * would iterate in: removal shifts the rest down, re-adding appends. Queries resolve ids through
 * the ObjectRegister's idToObj and dedupe with a per-id query stamp.
 */
export class Grid<T extends GameObject = GameObject> {
    readonly width: number;
    readonly height: number;
    readonly cellSize = 16;

    /** cell (x, y) is cells[x * (height + 1) + y] */
    readonly cells: number[][];
    private readonly _stride: number;

    // Occupancy and ground checks only need these two subsets. Mirror the main
    // cell order, including ties between surfaces, and allocate a list on first use.
    private readonly playerCells: number[][];
    private readonly surfaceCells: number[][];

    /** set by ObjectRegister; ids in cells always resolve to a live object */
    idToObj: Array<T | null> = [];

    private readonly _queryStamp = new Uint32Array(ID_LIMIT);
    private nextQueryId = 1;
    private revision = 0;
    private readonly changedAt: Float64Array;

    /** which clients' cameras cover which objects; every cell change below keeps it in sync */
    readonly interest: Interest;

    constructor(width: number, height: number) {
        this.width = Math.floor(width / this.cellSize);
        this.height = Math.floor(height / this.cellSize);

        this._stride = this.height + 1;
        this.cells = Array.from({ length: (this.width + 1) * this._stride }, () => []);
        this.playerCells = new Array(this.cells.length);
        this.surfaceCells = new Array(this.cells.length);
        this.changedAt = new Float64Array(this.cells.length);
        this.interest = new Interest(this, this.cells.length, this._stride, ID_LIMIT);
    }

    /** ids in cell (x, y), in query order; x in [0, width], y in [0, height]. Don't mutate. */
    cellIds(x: number, y: number): readonly number[] {
        return this.cells[x * this._stride + y];
    }

    private subsetCells(obj: T) {
        const type = obj.__type;
        if (type === ObjectType.Player) return this.playerCells;
        if (type === ObjectType.Building || type === ObjectType.Decal) return this.surfaceCells;
        return undefined;
    }

    cellPlayers(x: number, y: number): readonly number[] {
        return this.playerCells[x * this._stride + y] ?? EMPTY_IDS;
    }

    cellSurfaces(x: number, y: number): readonly number[] {
        return this.surfaceCells[x * this._stride + y] ?? EMPTY_IDS;
    }

    cellX(x: number): number {
        return math.clamp(Math.floor(x / this.cellSize), 0, this.width);
    }

    cellY(y: number): number {
        return math.clamp(Math.floor(y / this.cellSize), 0, this.height);
    }

    /**
     * Called by ObjectRegister.register once the object has an id. Objects that called
     * updateObject before they had an id (obstacles do in their constructor) get inserted here;
     * nothing touches the grid in between, so cell order matches inserting them back then.
     */
    addObject(obj: T): void {
        this.updateObject(obj);
        if (!obj.__onGrid) {
            const b = obj.__gridBounds;
            this._insert(obj, b.min.x, b.min.y, b.max.x, b.max.y);
            obj.__onGrid = true;
            // clients whose camera covers its cells start seeing it
            this.interest.objectMoved(obj.__id, b.min.x, b.min.y, b.max.x, b.max.y);
        }
    }

    /**
     * Add an object to the grid system
     */
    updateObject(obj: T): void {
        const objBounds = obj.__gridBounds;

        const aabb = obj.bounds;
        // Get the bounds of the hitbox
        // Round it to the grid cells
        const minX = this.cellX(aabb.min.x + obj.pos.x);
        const minY = this.cellY(aabb.min.y + obj.pos.y);
        const maxX = this.cellX(aabb.max.x + obj.pos.x);
        const maxY = this.cellY(aabb.max.y + obj.pos.y);

        if (
            objBounds.min.x === minX && objBounds.min.y === minY && objBounds.max.x === maxX
            && objBounds.max.y === maxY
        ) {
            // An obstacle can move, rotate or change size inside its current cells.
            if (obj.__onGrid && obj.__type === ObjectType.Obstacle) {
                for (let x = minX; x <= maxX; x++) {
                    for (let y = minY; y <= maxY; y++) {
                        this.changedAt[x * this._stride + y] = ++this.revision;
                    }
                }
            }
            return;
        }

        // not remove(): interest compares its old and new cells in one go once it's inserted below
        if (obj.__onGrid) this._removeFromCells(obj);

        objBounds.min.x = minX;
        objBounds.min.y = minY;
        objBounds.max.x = maxX;
        objBounds.max.y = maxY;

        // not registered yet: addObject inserts it
        if (!obj.__id) return;

        // Add it to all grid cells that it intersects
        this._insert(obj, minX, minY, maxX, maxY);
        obj.__onGrid = true;
        // only clients whose camera covered its old cells but not its new ones, or the reverse, get told
        this.interest.objectMoved(obj.__id, minX, minY, maxX, maxY);
    }

    private _insert(obj: T, minX: number, minY: number, maxX: number, maxY: number): void {
        const cells = this.cells;
        const stride = this._stride;
        const id = obj.__id;
        const subset = this.subsetCells(obj);
        for (let x = minX; x <= maxX; x++) {
            const row = x * stride;
            for (let y = minY; y <= maxY; y++) {
                cells[row + y].push(id);
                if (subset) (subset[row + y] ??= []).push(id);
                this.changedAt[row + y] = ++this.revision;
            }
        }
    }

    /**
     * Remove an object from the grid system
     */
    remove(obj: T): void {
        // like upstream: an object that isn't on the grid keeps its bounds
        if (!obj.__onGrid) return;
        this._removeFromCells(obj);
        // every client that saw it stops seeing it
        this.interest.objectRemoved(obj.__id);
    }

    /** takes the object out of its cells without telling interest; callers do that */
    private _removeFromCells(obj: T): void {
        const { min, max } = obj.__gridBounds;
        const id = obj.__id;
        const subset = this.subsetCells(obj);
        const cells = this.cells;
        const stride = this._stride;
        for (let x = min.x; x <= max.x; x++) {
            const row = x * stride;
            for (let y = min.y; y <= max.y; y++) {
                const cell = cells[row + y];
                const len = cell.length;
                let i = cell.indexOf(id);
                if (i < 0) continue;
                for (; i < len - 1; i++) cell[i] = cell[i + 1];
                cell.length = len - 1;
                if (subset) {
                    const ids = subset[row + y];
                    ids.splice(ids.indexOf(id), 1);
                }
                this.changedAt[row + y] = ++this.revision;
            }
        }
        min.x =
            min.y =
            max.x =
            max.y =
                -1;
        obj.__onGrid = false;
    }

    private _newQuery(): number {
        let queryId = this.nextQueryId++;
        if (queryId === 0xffffffff) {
            this._queryStamp.fill(0);
            queryId = 1;
            this.nextQueryId = 2;
        }
        return queryId;
    }

    /** Fills out with the deduped objects of cells [minX, maxX] x [minY, maxY], x-major. */
    private _collect(minX: number, minY: number, maxX: number, maxY: number, out: T[]): T[] {
        if (minX === maxX && minY === maxY) {
            return this._collectCell(minX, minY, out);
        }
        let count = 0;
        const queryId = this._newQuery();
        const stamp = this._queryStamp;
        const idToObj = this.idToObj;
        const cells = this.cells;
        const stride = this._stride;

        for (let x = minX; x <= maxX; x++) {
            const row = x * stride;
            for (let y = minY; y <= maxY; y++) {
                const cell = cells[row + y];
                for (let i = 0; i < cell.length; i++) {
                    const id = cell[i];
                    if (stamp[id] === queryId) continue;
                    stamp[id] = queryId;
                    out[count++] = idToObj[id]!;
                }
            }
        }

        if (out.length !== count) out.length = count;
        return out;
    }

    /** Refresh candidates if the covered cells, their membership or obstacle geometry changed. */
    refreshCircle(pos: Vec2, rad: number, cache: CircleQuery, out: T[]): boolean {
        const minX = this.cellX(pos.x - rad);
        const minY = this.cellY(pos.y - rad);
        const maxX = this.cellX(pos.x + rad);
        const maxY = this.cellY(pos.y + rad);
        if (minX === cache.minX && minY === cache.minY && maxX === cache.maxX && maxY === cache.maxY) {
            let lastChange = 0;
            for (let x = minX; x <= maxX; x++) {
                for (let y = minY; y <= maxY; y++) {
                    lastChange = Math.max(lastChange, this.changedAt[x * this._stride + y]);
                }
            }
            if (lastChange <= cache.revision) return false;
        }
        cache.minX = minX;
        cache.minY = minY;
        cache.maxX = maxX;
        cache.maxY = maxY;
        cache.revision = this.revision;
        this._collect(minX, minY, maxX, maxY, out);
        return true;
    }

    /**
     * Get all objects near this collider
     * This transforms the collider into a rectangle
     * and gets all objects intersecting it after rounding it to grid cells
     * @param coll The collider
     * @param out optional reused result array, cleared first
     * @return An array with the objects near this collider
     */
    intersectCollider(coll: Collider, out: T[] = []): T[] {
        if (coll.type === collider.Type.Circle) {
            const { pos, rad } = coll;
            return this._collect(
                this.cellX(pos.x - rad),
                this.cellY(pos.y - rad),
                this.cellX(pos.x + rad),
                this.cellY(pos.y + rad),
                out,
            );
        }
        return this._collect(
            this.cellX(coll.min.x),
            this.cellY(coll.min.y),
            this.cellX(coll.max.x),
            this.cellY(coll.max.y),
            out,
        );
    }

    /**
     * Get all objects near this game object
     * @param obj The game object. NOTE: it must already be inside the grid
     * @return An array with the objects near this collider
     */
    intersectGameObject(obj: GameObject, out: T[] = []): T[] {
        const { min, max } = obj.__gridBounds;
        return this._collect(min.x, min.y, max.x, max.y, out);
    }

    intersectAABBSet(aabb: AABB): Set<T> {
        const minX = this.cellX(aabb.min.x);
        const minY = this.cellY(aabb.min.y);
        const maxX = this.cellX(aabb.max.x);
        const maxY = this.cellY(aabb.max.y);

        const objects = new Set<T>();
        const queryId = this._newQuery();
        const stamp = this._queryStamp;
        const idToObj = this.idToObj;
        const cells = this.cells;
        const stride = this._stride;

        for (let x = minX; x <= maxX; x++) {
            const row = x * stride;
            for (let y = minY; y <= maxY; y++) {
                const cell = cells[row + y];
                for (let i = 0; i < cell.length; i++) {
                    const id = cell[i];
                    if (stamp[id] === queryId) continue;
                    stamp[id] = queryId;
                    objects.add(idToObj[id]!);
                }
            }
        }

        return objects;
    }

    /** @param out optional reused result array, cleared first */
    intersectPos(pos: Vec2, out: T[] = []): T[] {
        return this._collectCell(this.cellX(pos.x), this.cellY(pos.y), out);
    }

    private _collectCell(x: number, y: number, out: T[]): T[] {
        const cell = this.cells[x * this._stride + y];
        const idToObj = this.idToObj;
        for (let i = 0; i < cell.length; i++) out[i] = idToObj[cell[i]]!;
        if (out.length !== cell.length) out.length = cell.length;
        return out;
    }

    /** @param out optional reused result array, cleared first */
    intersectLineSegment(lineStart: Vec2, lineEnd: Vec2, out: T[] = []): T[] {
        const start = this._roundToCells(lineStart);
        const end = this._roundToCells(lineEnd);

        const diff = v2.sub(lineEnd, lineStart);

        const gridDeltaX = lineEnd.x >= lineStart.x ? 1 : -1;
        const gridDeltaY = lineEnd.y >= lineStart.y ? 1 : -1;

        const deltaX = Math.abs(diff.x) > 0.00001
            ? (gridDeltaX * this.cellSize) / diff.x
            : Number.MAX_VALUE;
        const deltaY = Math.abs(diff.y) > 0.00001
            ? (gridDeltaY * this.cellSize) / diff.y
            : Number.MAX_VALUE;

        const relativeX = math.mod(lineStart.x / this.cellSize, 1);
        const relativeY = math.mod(lineStart.y / this.cellSize, 1);

        let x = deltaX * (gridDeltaX > 0 ? 1 - relativeX : relativeX);
        let y = deltaY * (gridDeltaY > 0 ? 1 - relativeY : relativeY);

        const objects = out;
        objects.length = 0;
        const queryId = this._newQuery();
        const stamp = this._queryStamp;
        const idToObj = this.idToObj;

        while (true) {
            const cell = this.cells[start.x * this._stride + start.y];

            for (let i = 0; i < cell.length; i++) {
                const id = cell[i];
                if (stamp[id] === queryId) continue;

                stamp[id] = queryId;
                objects.push(idToObj[id]!);
            }
            if (start.x == end.x && start.y == end.y) {
                break;
            }
            if (x < y) {
                x += deltaX;
                start.x += gridDeltaX;
                if (start.x < 0 || start.x >= this.width) {
                    break;
                }
            } else {
                y += deltaY;
                start.y += gridDeltaY;
                if (start.y < 0 || start.y >= this.height) {
                    break;
                }
            }
        }

        return objects;
    }

    /**
     * Rounds a position to this grid cells
     */
    private _roundToCells(vector: Vec2): Vec2 {
        return {
            x: this.cellX(vector.x),
            y: this.cellY(vector.y),
        };
    }
}

/**
 * Row-major grid for loot collision pairs.
 * @link https://github.com/reu/broadphase.js/blob/master/src/hash-grid.js
 */
export class HashGrid<T extends Pick<Loot, "pos" | "lootRad" | "destroyed"> = Loot> {
    width: number;
    height: number;
    cellSize: number;
    rows: number;
    cols: number;

    // Four cell coordinates per loot array index: xMin, xMax, yMin, yMax. A destroyed
    // item has xMin = -1. Only the first counts[idx] entries of each cell are live.
    private readonly bounds: number[] = [];
    private readonly cells: number[][];
    private readonly counts: Uint32Array;
    /** One bit per cell with at least two items, visited in row-major order. */
    private readonly crowded: Uint32Array;

    constructor(width: number, height: number, cellSize: number) {
        this.width = width;
        this.height = height;

        this.cellSize = cellSize;

        this.rows = Math.ceil(this.height / this.cellSize);
        this.cols = Math.ceil(this.width / this.cellSize);

        this.cells = Array.from({ length: this.rows * this.cols }, () => []);
        this.counts = new Uint32Array(this.cells.length);
        this.crowded = new Uint32Array((this.rows * this.cols + 31) >>> 5);
    }

    /**
     * Cache cell membership only. Use indices so replacements or reordering within a
     * cell still visit the current loot in insertion order. Each shared cell must
     * resolve the pair again, as earlier collisions can change either position.
     */
    check(loots: T[], resolver: (a: T, b: T) => void) {
        const length = loots.length;
        const { cells, crowded, rows, cols, cellSize, bounds } = this;
        let changed = bounds.length !== length * 4;

        for (let i = 0; i < length; i++) {
            const loot = loots[i];
            const offset = i * 4;
            if (loot.destroyed) {
                if (bounds[offset] !== -1) changed = true;
                bounds[offset] = -1;
                continue;
            }

            const xMin = Math.max(((loot.pos.x - loot.lootRad) / cellSize) << 0, 0);
            const xMax = Math.min(((loot.pos.x + loot.lootRad) / cellSize) << 0, cols - 1);
            const yMin = Math.max(((loot.pos.y - loot.lootRad) / cellSize) << 0, 0);
            const yMax = Math.min(((loot.pos.y + loot.lootRad) / cellSize) << 0, rows - 1);

            if (
                bounds[offset] === xMin && bounds[offset + 1] === xMax
                && bounds[offset + 2] === yMin && bounds[offset + 3] === yMax
            ) {
                continue;
            }
            bounds[offset] = xMin;
            bounds[offset + 1] = xMax;
            bounds[offset + 2] = yMin;
            bounds[offset + 3] = yMax;
            changed = true;
        }

        if (changed) {
            bounds.length = length * 4;
            this.rebuild();
        }

        for (let w = 0; w < crowded.length; w++) {
            let bits = crowded[w];
            while (bits !== 0) {
                const bit = bits & -bits;
                bits ^= bit;
                const idx = (w << 5) | bitIndex(bit);
                const cell = cells[idx];
                const count = this.counts[idx];
                for (let i = 0; i < count - 1; i++) {
                    const a = loots[cell[i]];
                    for (let j = i + 1; j < count; j++) {
                        const b = loots[cell[j]];
                        resolver(a, b);
                    }
                }
            }
        }
    }

    private rebuild() {
        const { bounds, counts, cells, crowded, cols } = this;
        counts.fill(0);
        crowded.fill(0);
        for (let offset = 0; offset < bounds.length; offset += 4) {
            const xMin = bounds[offset];
            if (xMin === -1) continue;
            const xMax = bounds[offset + 1];
            const yMin = bounds[offset + 2];
            const yMax = bounds[offset + 3];
            for (let y = yMin; y <= yMax; y++) {
                for (let x = xMin; x <= xMax; x++) {
                    const idx = y * cols + x;
                    const n = counts[idx]++;
                    cells[idx][n] = offset / 4;
                    if (n === 1) crowded[idx >>> 5] |= 1 << (idx & 31);
                }
            }
        }
    }
}
