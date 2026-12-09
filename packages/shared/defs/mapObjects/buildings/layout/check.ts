// Checks for buildings and structures, no browser needed (CLI: bun building check).
//
// Buildings and structures fail on children of a type nothing defines (a crash at spawn).
// Buildings fail on furniture that pokes into walls (`*_wall_*` types; fixtures up
// to 1.2 units like bottles and switches may touch them), duplicate children and
// broken puzzles. Structures fail on stairs whose top end is inside a wall and on
// an interior sound tied to a puzzle no layer has.
// Bridges (buildings or structures with `terrain.bridge`) fail without land bounds,
// or when a land bound overlaps a water bound (map generation could never place them).
// Notes (not failures): objects outside every floor (porches, yards) and stairs
// whose bottom end isn't on a floor below (true for bridges and bunker shafts).
import type { AABB } from "../../../../utils/coldet.ts";
import { coldet } from "../../../../utils/coldet.ts";
import { collider } from "../../../../utils/collider.ts";
import { math } from "../../../../utils/math.ts";
import { v2, type Vec2 } from "../../../../utils/v2.ts";
import { Puzzles } from "../../../puzzles.ts";
import { MapObjectDefs } from "../../../register.ts";
import type { BuildingDef } from "../buildingDefs.ts";
import { isMounted } from "./layout.ts";

type Child = BuildingDef["mapObjects"][number];

interface Placed {
    child: Child;
    type: string;
    box: AABB;
    role: "wall" | "opening" | "fixture" | "furniture";
}

/** Small things (bottles, switches) sit on bars and walls on purpose. */
const FIXTURE_SIZE = 1.2;

function overlap(a: AABB, b: AABB, slack: number) {
    return a.min.x < b.max.x - slack && b.min.x < a.max.x - slack && a.min.y < b.max.y - slack
        && b.min.y < a.max.y - slack;
}

function place(def: BuildingDef): Placed[] {
    const placed: Placed[] = [];
    for (const child of def.mapObjects) {
        if (typeof child.type !== "string" || !child.type) continue;
        const childDef = MapObjectDefs.typeToDef(child.type);
        if (childDef.type !== "obstacle" || !childDef.collidable) continue;
        const col = collider.transform(childDef.collision, child.pos, math.oriToRad(child.ori), child.scale);
        const box = collider.toAabb(col);
        const big = Math.max(box.max.x - box.min.x, box.max.y - box.min.y) > FIXTURE_SIZE;
        let role: Placed["role"] = big ? "furniture" : "fixture";
        if (childDef.isWindow || childDef.door || child.type.includes("window")) role = "opening";
        // Wall runs: `*_wall_*` types or `<family>_<length>` (bridge_rail_20); bars and
        // columns are walls to the game but furniture here.
        else if (childDef.isWall && (child.type.includes("_wall_") || /_\d+(_\d+)?$/.test(child.type))) role = "wall";
        placed.push({ child, type: child.type, box, role });
    }
    return placed;
}

/** Furniture children that overlap a wall, with the wall they hit. */
export function wallOverlaps(def: BuildingDef): Array<{ thing: Placed; wall: Placed }> {
    const placed = place(def);
    const walls = placed.filter((p) => p.role === "wall");
    return placed
        .filter((p) => p.role === "furniture")
        .flatMap((thing) => walls.filter((wall) => overlap(thing.box, wall.box, 0.1)).map((wall) => ({ thing, wall })));
}

/** Child types (every option of a random pick) that no def defines: the game would crash spawning them. */
function unknownChildren(children: Array<{ type?: string | Record<string, number> }>): string[] {
    const names = children.flatMap((c) => (typeof c.type === "object" ? Object.keys(c.type) : [c.type ?? ""]));
    return [...new Set(names.filter((n) => n && !MapObjectDefs.typeExists(n)))];
}

export function checkBuilding(type: string): { problems: string[]; notes: string[] } {
    const def = MapObjectDefs.typeToDef(type, "building");
    const unknown = unknownChildren(def.mapObjects);
    if (unknown.length) return { problems: [`children of unknown type: ${unknown.join(", ")}`], notes: [] };
    const placed = place(def);

    // Identical children stack two obstacles on one spot (double walls, double loot).
    const seen = new Map<string, number>();
    for (const child of def.mapObjects) {
        if (!child.type) continue;
        const key = JSON.stringify(child);
        seen.set(key, (seen.get(key) ?? 0) + 1);
    }
    const duplicates = [...seen].filter(([, n]) => n > 1).map(([k, n]) => `${n}x ${k}`);

    const floors = def.floor.surfaces.flatMap((s) => s.collision);
    const problems: string[] = [];
    const notes: string[] = [];
    const fmt = (p: Placed) => {
        const [x0, y0, x1, y1] = [p.box.min.x, p.box.min.y, p.box.max.x, p.box.max.y].map((n) => +n.toFixed(2));
        return `${p.type} [${x0}, ${y0}, ${x1}, ${y1}]`;
    };
    // Layouts declare objects set into walls with `mounted: true`; anything else in a wall is a mistake.
    for (const { thing, wall } of wallOverlaps(def)) {
        if (isMounted(thing.child)) continue;
        problems.push(`${fmt(thing)} overlaps ${fmt(wall)} (add \`mounted: true\` if on purpose)`);
    }
    for (const thing of placed.filter((p) => p.role === "furniture" || p.role === "fixture")) {
        const center = { x: (thing.box.min.x + thing.box.max.x) / 2, y: (thing.box.min.y + thing.box.max.y) / 2 };
        if (!floors.some((f) => coldet.testPointAabb(center, f.min, f.max))) {
            notes.push(`${fmt(thing)} stands outside every floor`);
        }
    }
    problems.push(...duplicates.map((d) => `duplicate child: ${d}`));
    problems.push(...checkBridge(def));
    const puzzle = checkPuzzle(type);
    problems.push(...puzzle.problems);
    notes.push(...puzzle.notes);
    return { problems, notes };
}

/**
 * Puzzle sequence exists, every step has a piece, and the reward object is a direct child.
 * Pieces outside the sequence are decoys (pressing one fails the attempt), so only a note;
 * woods maps swap in `<name>_woods`, whose pieces count as used.
 */
function checkPuzzle(type: string): { problems: string[]; notes: string[] } {
    const def = MapObjectDefs.typeToDef(type, "building");
    const pieces = new Set(def.mapObjects.map((c) => c.puzzlePiece).filter((p): p is string => !!p));
    const problems: string[] = [];
    const notes: string[] = [];
    if (!def.puzzle) {
        if (pieces.size) problems.push(`has puzzle pieces (${[...pieces].join(", ")}) but no puzzle`);
        return { problems, notes };
    }
    const sequence = Puzzles[def.puzzle.name];
    if (!sequence) {
        // The server looks the sequence up when a piece is pressed.
        const msg = `puzzle "${def.puzzle.name}" is not in puzzles.ts`;
        if (pieces.size) problems.push(msg);
        else notes.push(`${msg} (no pieces, so it can never be pressed)`);
        return { problems, notes };
    }
    const missing = [...new Set(sequence)].filter((p) => !pieces.has(p));
    if (missing.length) {
        problems.push(`puzzle "${def.puzzle.name}" has no piece for: ${missing.join(", ")} (unsolvable)`);
    }
    const used = new Set([...sequence, ...(Puzzles[`${def.puzzle.name}_woods`] ?? [])]);
    const decoys = [...pieces].filter((p) => !used.has(p));
    if (decoys.length) notes.push(`decoy puzzle pieces (not in "${def.puzzle.name}"): ${decoys.join(", ")}`);
    if (!def.mapObjects.some((c) => c.type === def.puzzle!.completeUseType)) {
        problems.push(`puzzle completes by using ${def.puzzle.completeUseType}, which isn't a child of ${type}`);
    }
    return { problems, notes };
}

interface LayerGeometry {
    floors: AABB[];
    walls: AABB[];
    puzzles: string[];
}

/** Floors, walls and puzzle names of a building and the buildings inside it, in parent space. */
function layerGeometry(
    type: string,
    pos: Vec2,
    ori: number,
    out: LayerGeometry = { floors: [], walls: [], puzzles: [] },
) {
    const def = MapObjectDefs.typeToDef(type);
    if (def.type !== "building") return out;
    const place = (c: Parameters<typeof collider.transform>[0]) =>
        collider.toAabb(collider.transform(c, pos, math.oriToRad(ori), 1));
    for (const s of def.floor.surfaces) out.floors.push(...s.collision.map(place));
    for (const z of def.ceiling.zoomRegions) if (z.zoomIn) out.floors.push(place(z.zoomIn));
    if (def.puzzle) out.puzzles.push(def.puzzle.name);
    for (const child of def.mapObjects) {
        if (typeof child.type !== "string" || !child.type) continue;
        const childDef = MapObjectDefs.typeToDef(child.type);
        const childPos = math.addAdjust(pos, child.pos, ori);
        const childOri = (child.ori + ori) % 4;
        if (childDef.type === "building") layerGeometry(child.type, childPos, childOri, out);
        if (childDef.type === "obstacle" && childDef.collidable && childDef.isWall) {
            out.walls.push(
                collider.toAabb(collider.transform(childDef.collision, childPos, math.oriToRad(childOri), child.scale)),
            );
        }
    }
    return out;
}

const pointIn = (p: Vec2, b: AABB) => coldet.testPointAabb(p, b.min, b.max);

/** Land bounds must exist on a bridge and never overlap its water bounds. */
function checkBridge(def: { terrain?: { bridge?: unknown }; bridgeLandBounds?: AABB[]; bridgeWaterBounds?: AABB[] }) {
    const problems: string[] = [];
    if (def.terrain?.bridge && !def.bridgeLandBounds?.length) {
        problems.push("is a bridge (terrain.bridge) but has no land bounds, so it could spawn floating");
    }
    for (const land of def.bridgeLandBounds ?? []) {
        for (const water of def.bridgeWaterBounds ?? []) {
            if (coldet.testAabbAabb(land.min, land.max, water.min, water.max)) {
                const r = (a: AABB) => `[${a.min.x}, ${a.min.y}, ${a.max.x}, ${a.max.y}]`;
                problems.push(`land bound ${r(land)} overlaps water bound ${r(water)}: no river can satisfy both`);
            }
        }
    }
    return problems;
}

export function checkStructure(type: string): { problems: string[]; notes: string[] } {
    const def = MapObjectDefs.typeToDef(type, "structure");
    const unknown = unknownChildren(def.layers);
    if (unknown.length) return { problems: [`layers of unknown type: ${unknown.join(", ")}`], notes: [] };
    const layers = def.layers.map((l) => layerGeometry(l.type, l.pos, l.ori));
    const [ground, below] = layers;
    const problems: string[] = [];
    const notes: string[] = [];
    def.stairs.forEach((st, i) => {
        const c = st.collision;
        const center = v2.create((c.min.x + c.max.x) / 2, (c.min.y + c.max.y) / 2);
        const half = (Math.abs(st.downDir.x) * (c.max.x - c.min.x) + Math.abs(st.downDir.y) * (c.max.y - c.min.y)) / 2;
        const top = v2.add(center, v2.mul(st.downDir, -(half + 0.5)));
        const bottom = v2.add(center, v2.mul(st.downDir, half + 0.5));
        const at = (p: Vec2) => `(${+p.x.toFixed(2)}, ${+p.y.toFixed(2)})`;
        if (Math.abs(v2.length(st.downDir) - 1) > 1e-9) {
            problems.push(`stairs ${i}: down direction isn't a unit vector`);
        }
        if (ground?.walls.some((w) => pointIn(top, w))) {
            problems.push(`stairs ${i}: top end ${at(top)} is inside a wall`);
        }
        if (below && !(below.floors.some((f) => pointIn(bottom, f)) && !below.walls.some((w) => pointIn(bottom, w)))) {
            notes.push(`stairs ${i}: bottom end ${at(bottom)} isn't on a floor below`);
        }
    });
    problems.push(...checkBridge(def));
    const puzzle = def.interiorSound?.puzzle;
    if (puzzle && !layers.some((l) => l.puzzles.includes(puzzle))) {
        problems.push(`interior sound waits for puzzle "${puzzle}", which no layer has`);
    }
    return { problems, notes };
}
