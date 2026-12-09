import type { AABB } from "../../../../utils/coldet.ts";
import type { Collider } from "../../../../utils/coldet.ts";
import { collider } from "../../../../utils/collider.ts";
import { v2, type Vec2 } from "../../../../utils/v2.ts";
import type { SurfaceData, SurfaceType, TerrainSpawnDef } from "../../../mapObjectsTyping.ts";
import type { BuildingDef, FloorImage } from "../buildingDefs.ts";
import { obstacleLength, resolveWallName, wallType } from "./walls.ts";

//
// Building layouts: the authoring format.
//
// Everything is in building space (units, +y is north), points are [x, y]
// and boxes are [x0, y0, x1, y1] given by two opposite corners.
// A layout compiles to a plain BuildingDef, so the server, client, net code
// and map generation don't know layouts exist.
//

export type P = [number, number];
export type Rect = [number, number, number, number];

/**
 * A child that becomes one of several types, picked by weight each time the
 * building spawns (`""` = nothing): `pick({ container_01: 1, container_02: 1 })`.
 */
export function pick(weights: Record<string, number>): Pick {
    return { pick: weights };
}

/** A weighted random choice made by `pick()`. */
export interface Pick {
    pick: Record<string, number>;
}

/** What an obj is: a type name, or a weighted random choice of types. */
export type ObjType = string | Pick;

/** Bridges: boxes that must be on land and boxes that must be over water when placed on a river. */
export interface BridgeBounds {
    land?: Rect[];
    water?: Rect[];
}

export interface Room {
    rect: Rect;
    surface: SurfaceType;
    /** Surface data (e.g. `isBright`); applies to the run of rooms with this surface it starts. */
    data?: SurfaceData;
    /** Rooms hide the ceiling while a player stands in them. Default true. */
    zoom?: boolean;
    /** Zoom-in box when it isn't the room itself. */
    zoomIn?: Rect;
}

/** A window centered `at` along the wall; the gap is 1 unit shorter than the window (3 for house windows). */
export interface WallWindow {
    at: number;
    type?: string;
    /** Sprite facing when it isn't outward (the collision is the same either way). */
    ori?: number;
    /** Distance off the wall's center line, when it differs from the wall's rule. */
    offset?: number;
    /**
     * Where the sprite stacks against the wall pieces either side of it (they overlap by 0.5).
     * Default: over both. under: under both. between: over the piece before it (from -> to)
     * and under the piece after it.
     */
    draw?: "under" | "between";
}

/** A door hinged at `from` (along the wall) that swings shut toward `to`. */
export interface WallDoor {
    from: number;
    to: number;
    type?: string;
    /** Distance off the wall's center line, when it differs from the wall's rule. */
    offset?: number;
}

/**
 * A straight, axis aligned run of wall from `from` to `to` (center line).
 * It is cut into wall pieces around its gaps, doors and windows.
 */
export interface Wall {
    family: string;
    from: P;
    to: P;
    /** Exterior walls push their doors and windows 0.25 units outward. */
    exterior?: boolean;
    /** Open gaps (no door), as [start, end] along the wall axis. */
    gaps?: Array<[number, number]>;
    doors?: WallDoor[];
    windows?: WallWindow[];
}

export interface Obj {
    type: ObjType;
    pos: P;
    ori?: number;
    scale?: number;
    /** Variants swap or move objects by slot name. Several objects can share a slot. */
    slot?: string;
    ignoreMapSpawnReplacement?: boolean;
    /** false: keep `ori` when the building itself is rotated. */
    inheritOri?: boolean;
    puzzlePiece?: string;
    layer?: number;
    /** Set into or against a wall on purpose (lockers, fire extinguishers); `check` allows it. */
    mounted?: boolean;
}

export interface Img {
    sprite: string;
    pos?: P;
    scale: number;
    alpha?: number;
    tint?: number;
    rot?: number;
    mirrorX?: boolean;
    mirrorY?: boolean;
    removeOnDamaged?: boolean;
}

export interface Layout {
    map?: BuildingDef["map"];
    /** Minimap shapes, each a colored box. */
    mapShapes?: Array<{ rect: Rect | Collider; color: number }>;
    groundPatches?: Array<
        { rect: Rect | Collider } & Omit<NonNullable<BuildingDef["mapGroundPatches"]>[number], "bound">
    >;
    /** Default: grass, not beach. */
    terrain?: TerrainSpawnDef;
    /** Fixed rotation, or the rotations map generation may choose from. */
    ori?: number;
    oris?: number[];
    /** Faction team that owns it (faction mode). */
    teamId?: BuildingDef["teamId"];
    /** Spawn scale range, and the scale it drops to when destroyed (breakable containers). */
    scale?: BuildingDef["scale"];
    bridge?: BridgeBounds;
    zIdx?: number;
    rooms: Room[];
    /** Zoom-in boxes are the rooms shrunk by `inset`; zoom-out boxes are the rooms grown by `outMargin` (null: none). */
    zoom?: { inset?: number; outMargin?: number | null };
    /** Zoom regions not tied to a room, added after the room ones. */
    zoomRegions?: Array<{ in?: Rect; out?: Rect; zoom?: number; noZoom?: boolean }>;
    /** Area other map objects keep clear of (boxes, or any collider). */
    bounds?: Array<Rect | Collider>;
    walls: Wall[];
    objs: Obj[];
    art: { floor: Img[]; ceiling: Img[] };
    ceiling?: Omit<BuildingDef["ceiling"], "zoomRegions" | "imgs">;
    /** Switch puzzle: pieces are objs with `puzzlePiece`, solving it uses the `completeUseType` obj. */
    puzzle?: BuildingDef["puzzle"];
    /** Particle emitters that run while the building is occupied (steam, smoke). */
    emitters?: Array<Omit<NonNullable<BuildingDef["occupiedEmitters"]>[number], "pos" | "dir"> & { pos: P; dir?: P }>;
    /** Looping positional sounds. */
    sounds?: Array<Omit<NonNullable<BuildingDef["soundEmitters"]>[number], "pos"> & { pos: P }>;
    /** Areas that heal players standing in them. */
    healRegions?: Array<{ rect: Rect | Collider; healRate: number }>;
    /** Where blood and gore decals may land. */
    goreRegion?: Rect;
}

export interface Variant {
    /** Slot name -> new type, or a patch for every object in that slot. */
    slots?: Record<string, ObjType | Partial<Omit<Obj, "slot">>>;
    objs?: Obj[];
    /** Extra ceiling sprites (snow, decorations) drawn over the base art. */
    ceilingImgs?: Img[];
    /** Show on the minimap legend as this type (a variant listed as its base). */
    mapAs?: string;
}

export const DOOR_TYPE = "house_door_01";
export const WINDOW_TYPE = "house_window_01";
const OPENING_OUTSET = 0.25;

// Door ori from the direction its panel points from the hinge.
const doorOriByDir: Record<string, number> = { "0,1": 0, "-1,0": 1, "0,-1": 2, "1,0": 3 };
// Window ori from the side of the building it faces.
const windowOriByDir: Record<string, number> = { "-1,0": 0, "0,1": 1, "1,0": 2, "0,-1": 3 };

const sources = new WeakMap<BuildingDef, Layout>();

/** The layout a compiled def came from (checks read it). */
export function layoutOf(def: BuildingDef): Layout | undefined {
    return sources.get(def);
}

export function rectToAabb(r: Rect): AABB {
    return collider.createAabb(
        v2.create(Math.min(r[0], r[2]), Math.min(r[1], r[3])),
        v2.create(Math.max(r[0], r[2]), Math.max(r[1], r[3])),
    );
}

/** A box given as a Rect, or any collider passed through as is. */
export function toCollider(r: Rect | Collider): Collider {
    return Array.isArray(r) ? rectToAabb(r) : r;
}

export function growRect(r: Rect, by: number): Rect {
    const a = rectToAabb(r);
    return [a.min.x - by, a.min.y - by, a.max.x + by, a.max.y + by];
}

function vec(p: P): Vec2 {
    return v2.create(p[0], p[1]);
}

function sign(n: number) {
    return Math.sign(n) || 0;
}

type Child = BuildingDef["mapObjects"][number];

export function compileWall(wall: Wall): Child[] {
    const vertical = wall.from[0] === wall.to[0];
    if (!vertical && wall.from[1] !== wall.to[1]) {
        throw new Error(`Wall ${wall.family} ${wall.from} -> ${wall.to} is not axis aligned`);
    }
    const axis = vertical ? 1 : 0;
    const cross = wall.from[1 - axis];
    const start = wall.from[axis];
    const end = wall.to[axis];
    const dir = sign(end - start);
    const at = (t: number, off = 0): Vec2 => vertical ? v2.create(cross + off, t) : v2.create(t, cross + off);
    const outward = wall.exterior ? sign(cross) : 0;
    const outset = outward * OPENING_OUTSET;

    // A hole can carry an opening that spawns between the pieces either side of it.
    const holes: Array<[number, number, Child?]> = [...(wall.gaps ?? [])];
    const openings: Child[] = [];
    const underOpenings: Child[] = [];
    for (const door of wall.doors ?? []) {
        holes.push([door.from, door.to]);
        const panel = sign(door.to - door.from);
        const key = vertical ? `0,${panel}` : `${panel},0`;
        openings.push({
            type: door.type ?? DOOR_TYPE,
            pos: at(door.from, door.offset ?? outset),
            scale: 1,
            ori: doorOriByDir[key],
        });
    }
    for (const win of wall.windows ?? []) {
        const gap = obstacleLength(win.type ?? WINDOW_TYPE) - 1;
        const key = vertical ? `${outward},0` : `0,${outward}`;
        const ori = win.ori ?? windowOriByDir[key];
        if (ori === undefined) throw new Error("Windows need an exterior wall off the building center, or an ori");
        const child = { type: win.type ?? WINDOW_TYPE, pos: at(win.at, win.offset ?? outset), scale: 1, ori };
        if (win.draw === "under") underOpenings.push(child);
        if (win.draw === undefined) openings.push(child);
        holes.push([win.at - gap / 2, win.at + gap / 2, win.draw === "between" ? child : undefined]);
    }

    // Walk the run from start to end, emitting a piece for every solid stretch.
    const sorted = holes
        .map(([a, b, child]): [number, number, Child?] =>
            dir > 0 ? [Math.min(a, b), Math.max(a, b), child] : [Math.max(a, b), Math.min(a, b), child]
        )
        .sort((a, b) => (a[0] - b[0]) * dir);
    const pieces: Child[] = [];
    let cursor = start;
    const emit = (a: number, b: number) => {
        const len = Math.abs(b - a);
        if (len <= 0) return;
        pieces.push({ type: wallType(wall.family, len), pos: at((a + b) / 2), scale: 1, ori: vertical ? 0 : 1 });
    };
    for (const [a, b, child] of sorted) {
        emit(cursor, a);
        if (child) pieces.push(child);
        cursor = b;
    }
    emit(cursor, end);
    return [...underOpenings, ...pieces, ...openings];
}

const mountedChildren = new WeakSet<Child>();

/** True for a compiled child whose layout obj is `mounted` (set into a wall on purpose). */
export function isMounted(child: Child): boolean {
    return mountedChildren.has(child);
}

function compileObj(obj: Obj): Child {
    const type = typeof obj.type === "string" ? obj.type : obj.type.pick;
    for (const name of typeof type === "string" ? [type] : Object.keys(type)) resolveWallName(name);
    const child: Child = { type, pos: vec(obj.pos), scale: obj.scale ?? 1, ori: obj.ori ?? 0 };
    if (obj.ignoreMapSpawnReplacement !== undefined) child.ignoreMapSpawnReplacement = obj.ignoreMapSpawnReplacement;
    if (obj.inheritOri !== undefined) child.inheritOri = obj.inheritOri;
    if (obj.puzzlePiece !== undefined) child.puzzlePiece = obj.puzzlePiece;
    if (obj.layer !== undefined) child.layer = obj.layer;
    if (obj.mounted) mountedChildren.add(child);
    return child;
}

function compileImg(img: Img): FloorImage {
    const out: FloorImage = { sprite: img.sprite, scale: img.scale, alpha: img.alpha ?? 1, tint: img.tint ?? 0xffffff };
    if (img.pos) out.pos = vec(img.pos);
    if (img.rot !== undefined) out.rot = img.rot;
    if (img.mirrorX !== undefined) out.mirrorX = img.mirrorX;
    if (img.mirrorY !== undefined) out.mirrorY = img.mirrorY;
    if (img.removeOnDamaged !== undefined) out.removeOnDamaged = img.removeOnDamaged;
    return out;
}

function applySlots(objs: Obj[], slots: Variant["slots"]): Obj[] {
    if (!slots) return objs;
    for (const name of Object.keys(slots)) {
        if (!objs.some((o) => o.slot === name)) throw new Error(`Variant sets unknown slot "${name}"`);
    }
    return objs.map((obj) => {
        const patch = obj.slot ? slots[obj.slot] : undefined;
        if (patch === undefined) return obj;
        if (typeof patch === "string" || "pick" in patch) return { ...obj, type: patch };
        return { ...obj, ...patch };
    });
}

export function compileLayout(type: string, layout: Layout, variant: Variant = {}): BuildingDef {
    // Consecutive rooms of one surface share an entry; floors are looked up in this order.
    const surfaces: BuildingDef["floor"]["surfaces"] = [];
    for (const room of layout.rooms) {
        let surface = surfaces.at(-1);
        if (surface?.type !== room.surface || room.data) {
            surface = { type: room.surface, collision: [] };
            if (room.data) surface.data = room.data;
            surfaces.push(surface);
        }
        surface.collision.push(rectToAabb(room.rect));
    }

    const inset = layout.zoom?.inset ?? 0;
    const outMargin = layout.zoom?.outMargin === undefined ? 2 : layout.zoom.outMargin;
    const zoomRegions = layout.rooms.filter((r) => r.zoom !== false).map((room) => {
        const region: BuildingDef["ceiling"]["zoomRegions"][number] = {
            zoomIn: rectToAabb(room.zoomIn ?? growRect(room.rect, -inset)),
        };
        if (outMargin !== null) region.zoomOut = rectToAabb(growRect(room.rect, outMargin));
        return region;
    });
    for (const z of layout.zoomRegions ?? []) {
        const region: BuildingDef["ceiling"]["zoomRegions"][number] = {};
        if (z.in) region.zoomIn = rectToAabb(z.in);
        if (z.out) region.zoomOut = rectToAabb(z.out);
        if (z.zoom !== undefined) region.zoom = z.zoom;
        if (z.noZoom !== undefined) region.noZoom = z.noZoom;
        zoomRegions.push(region);
    }

    const art = {
        floor: layout.art.floor.map(compileImg),
        ceiling: layout.art.ceiling.map(compileImg),
    };

    const objs = [...applySlots(layout.objs, variant.slots), ...(variant.objs ?? [])];
    const mapObjects = [
        ...layout.walls.flatMap(compileWall),
        ...objs.filter((o) => o.type !== "").map(compileObj),
    ];

    const map = layout.mapShapes
        ? { ...layout.map, shapes: layout.mapShapes.map((s) => ({ collider: toCollider(s.rect), color: s.color })) }
        : layout.map;
    const def: BuildingDef = {
        type: "building",
        terrain: layout.terrain ?? { grass: true, beach: false },
        floor: { surfaces, imgs: art.floor },
        ceiling: {
            zoomRegions,
            ...layout.ceiling,
            imgs: [...art.ceiling, ...(variant.ceilingImgs ?? []).map(compileImg)],
        },
        mapObjects,
    };
    if (map) def.map = map;
    if (layout.ori !== undefined) def.ori = layout.ori;
    if (layout.oris) def.oris = layout.oris;
    if (layout.teamId !== undefined) def.teamId = layout.teamId;
    if (layout.scale) def.scale = layout.scale;
    if (layout.bridge?.land) def.bridgeLandBounds = layout.bridge.land.map(rectToAabb);
    if (layout.bridge?.water) def.bridgeWaterBounds = layout.bridge.water.map(rectToAabb);
    if (layout.zIdx !== undefined) def.zIdx = layout.zIdx;
    if (layout.bounds) def.mapObstacleBounds = layout.bounds.map(toCollider);
    if (layout.groundPatches) {
        def.mapGroundPatches = layout.groundPatches.map(({ rect, ...rest }) => ({ bound: toCollider(rect), ...rest }));
    }
    if (layout.puzzle) def.puzzle = layout.puzzle;
    if (layout.emitters) {
        def.occupiedEmitters = layout.emitters.map(({ pos, dir, ...rest }) => {
            const emitter: NonNullable<BuildingDef["occupiedEmitters"]>[number] = { ...rest, pos: vec(pos) };
            if (dir) emitter.dir = vec(dir);
            return emitter;
        });
    }
    if (layout.sounds) def.soundEmitters = layout.sounds.map(({ pos, ...rest }) => ({ ...rest, pos: vec(pos) }));
    if (layout.healRegions) {
        def.healRegions = layout.healRegions.map((h) => ({ collision: toCollider(h.rect), healRate: h.healRate }));
    }
    if (layout.goreRegion) def.goreRegion = rectToAabb(layout.goreRegion);
    if (variant.mapAs !== undefined) def.map = { ...def.map, displayType: variant.mapAs };
    sources.set(def, layout);
    return def;
}

/**
 * Compiles one layout into a BuildingDef per variant: `{ [type]: Variant }`.
 * The base type is just the variant with nothing (or the fewest slots) set.
 */
export function defineBuilding(layout: Layout, variants: Record<string, Variant>): Record<string, BuildingDef> {
    const defs: Record<string, BuildingDef> = {};
    for (const [type, variant] of Object.entries(variants)) {
        defs[type] = compileLayout(type, layout, variant);
    }
    return defs;
}
