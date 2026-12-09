import type { AABB } from "../../../../utils/coldet.ts";
import { v2, type Vec2 } from "../../../../utils/v2.ts";
import type { TerrainSpawnDef } from "../../../mapObjectsTyping.ts";
import type { StructureDef } from "../../structureDefs.ts";
import { type BridgeBounds, type P, type Rect, rectToAabb } from "./layout.ts";

//
// Structure layouts: buildings stacked on layers (a club over its bathhouse,
// a bunker entrance over its sublevel), joined by stairs.
//
// Same conventions as building layouts: structure space, [x, y] points,
// [x0, y0, x1, y1] boxes. `layers[0]` is the ground floor, `layers[1]` the
// floor below.
//

/** Which way is down the stairs, as a compass direction (+y is north) or a vector. */
export type Down = "north" | "south" | "east" | "west" | P;

export const downDirs: Record<Exclude<Down, P>, P> = { north: [0, 1], south: [0, -1], east: [1, 0], west: [-1, 0] };

export function downDir(down: Down): P {
    return Array.isArray(down) ? down : downDirs[down];
}

export interface StructureLayer {
    type: string;
    pos: P;
    ori?: number;
    underground?: boolean;
    inheritOri?: number;
}

export interface Stairs {
    rect: Rect;
    down: Down;
    /** Ceilings stay shut while walking these stairs (they lead somewhere hidden). */
    noCeilingReveal?: boolean;
    lootOnly?: boolean;
}

export interface StructureLayout {
    terrain?: TerrainSpawnDef;
    ori?: number;
    category?: string;
    teamId?: number;
    /** Area other map objects keep clear of. */
    bounds?: Rect[];
    layers: StructureLayer[];
    stairs: Stairs[];
    /** Where the ground layer is cut away while a player is below. */
    mask: Rect[];
    interiorSound?: StructureDef["interiorSound"];
    bridge?: BridgeBounds;
}

export interface StructureVariant {
    /** Layer building type -> replacement type. */
    swap?: Record<string, string>;
}

function vec(p: P): Vec2 {
    return v2.create(p[0], p[1]);
}

const boxes = (rects: Rect[]): AABB[] => rects.map(rectToAabb);

export function compileStructure(type: string, layout: StructureLayout, variant: StructureVariant = {}): StructureDef {
    for (const name of Object.keys(variant.swap ?? {})) {
        if (!layout.layers.some((l) => l.type === name)) throw new Error(`Variant swaps unknown layer "${name}"`);
    }
    const def: StructureDef = {
        type: "structure",
        terrain: layout.terrain ?? { grass: true, beach: false },
        layers: layout.layers.map((l) => {
            const layer: StructureDef["layers"][number] = {
                type: variant.swap?.[l.type] ?? l.type,
                pos: vec(l.pos),
                ori: l.ori ?? 0,
            };
            if (l.underground !== undefined) layer.underground = l.underground;
            if (l.inheritOri !== undefined) layer.inheritOri = l.inheritOri;
            return layer;
        }),
        stairs: layout.stairs.map((s) => {
            const stairs: StructureDef["stairs"][number] = {
                collision: rectToAabb(s.rect),
                downDir: vec(downDir(s.down)),
            };
            if (s.noCeilingReveal !== undefined) stairs.noCeilingReveal = s.noCeilingReveal;
            if (s.lootOnly !== undefined) stairs.lootOnly = s.lootOnly;
            return stairs;
        }),
        mask: boxes(layout.mask),
    };
    if (layout.ori !== undefined) def.ori = layout.ori;
    if (layout.category !== undefined) def.category = layout.category;
    if (layout.teamId !== undefined) def.teamId = layout.teamId;
    if (layout.bounds) def.mapObstacleBounds = boxes(layout.bounds);
    if (layout.interiorSound) def.interiorSound = layout.interiorSound;
    if (layout.bridge?.land) def.bridgeLandBounds = boxes(layout.bridge.land);
    if (layout.bridge?.water) def.bridgeWaterBounds = boxes(layout.bridge.water);
    return def;
}

/** Compiles one structure layout into a StructureDef per variant: `{ [type]: StructureVariant }`. */
export function defineStructure(
    layout: StructureLayout,
    variants: Record<string, StructureVariant>,
): Record<string, StructureDef> {
    const defs: Record<string, StructureDef> = {};
    for (const [type, variant] of Object.entries(variants)) defs[type] = compileStructure(type, layout, variant);
    return defs;
}
