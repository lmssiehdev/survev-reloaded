import type { Rect } from "../../packages/shared/defs/mapObjects/buildings/layout/layout.ts";
import type { AABB } from "../../packages/shared/utils/coldet.ts";
import { collider } from "../../packages/shared/utils/collider.ts";
import { math } from "../../packages/shared/utils/math.ts";
import { allTypes, childTypes, def, type Kind, kind, mapsSpawning, size } from "./defs.ts";

const rect = (a: AABB): Rect => [a.min.x, a.min.y, a.max.x, a.max.y];

/** A building child with its type resolved and its box in building space. */
interface Kid {
    type: string;
    /** Every type a weighted random child can become. */
    types: string[];
    kind: Kind | "random" | "empty";
    pos: [number, number];
    ori: number;
    scale: number;
    box?: Rect;
    flags: Record<string, unknown>;
}

function kids(type: string): Kid[] {
    const d = def(type);
    if (d.type !== "building") return [];
    return d.mapObjects.map((c) => {
        const types = typeof c.type === "object" ? Object.keys(c.type).filter(Boolean) : [c.type ?? ""].filter(Boolean);
        const { type: _t, pos, ori, scale, ...flags } = c;
        const kid: Kid = {
            type: typeof c.type === "string" ? c.type : "random",
            types,
            kind: "empty",
            pos: [pos.x, pos.y],
            ori,
            scale,
            flags,
        };
        if (typeof c.type === "object") kid.kind = "random";
        if (typeof c.type === "string" && c.type) {
            kid.kind = kind(c.type);
            const cd = def(c.type);
            if (cd.type === "obstacle") {
                kid.box = rect(collider.toAabb(collider.transform(cd.collision, pos, math.oriToRad(ori), scale)));
            }
        }
        return kid;
    });
}

let parentIndex: Map<string, string[]> | undefined;
function parents(type: string): string[] {
    if (!parentIndex) {
        parentIndex = new Map();
        for (const t of allTypes()) {
            for (const c of childTypes(t)) parentIndex.set(c, [...(parentIndex.get(c) ?? []), t]);
        }
    }
    return parentIndex.get(type) ?? [];
}

/** What a query expression can use, besides `t` (type name) and `d` (its def). */
function helpers(type: string) {
    return {
        kind: kind(type),
        kids: () => kids(type),
        walls: () => kids(type).filter((k) => k.kind === "wall"),
        floors: () => {
            const d = def(type);
            return d.type === "building"
                ? d.floor.surfaces.flatMap((s) => s.collision.map((c) => ({ surface: s.type, rect: rect(c) })))
                : [];
        },
        children: () => childTypes(type),
        parents: () => parents(type),
        maps: () => mapsSpawning(type),
        size: () => size(type),
        rect,
        /** Look up another type: defOf("club_01"), kindOf("house_door_01"). */
        defOf: def,
        kindOf: kind,
    };
}

function show(v: unknown): string {
    if (typeof v === "string") return v;
    return JSON.stringify(v);
}

/**
 * building query '<js expression>' [--kind k] [--tally] [--count] [--json] [--limit n]
 *
 * Runs the expression for every building and structure (or every type of --kind)
 * and prints the types where it is truthy, with the value unless it is `true`.
 * In scope: t (type), d (def), kind, kids(), walls(), floors(), children(), parents(),
 * maps(), size(), rect(aabb), defOf(type), kindOf(type). kids() gives each child's type, kind, pos, ori,
 * scale, box (obstacles, building space) and flags (inheritOri, puzzlePiece...).
 *
 *   query 'd.puzzle?.name'                                    buildings with puzzles
 *   query 'Object.keys(d)' --tally                            how often each field is used
 *   query 'kids().filter(k => k.flags.layer).length' --count  how many use per-child layers
 *   query 'd.occupiedEmitters?.length'                        buildings with steam/smoke
 * --tally counts values (array items count one by one) instead of listing types.
 */
export function query(args: string[], opts: Record<string, string | true>) {
    const expr = args[0];
    if (!expr) {
        throw new Error("usage: building query '<js expression>' [--kind k] [--tally] [--count] [--json] [--limit n]");
    }
    const run = new Function("t", "d", "h", `with (h) { return (${expr}); }`) as (
        t: string,
        d: unknown,
        h: object,
    ) => unknown;

    const kinds = typeof opts.kind === "string" ? [opts.kind] : ["building", "structure"];
    const types = allTypes().filter((t) => kinds.includes(kind(t)) || kinds.includes(def(t).type));
    const rows: Array<{ type: string; value: unknown }> = [];
    const errors = new Map<string, string>();
    for (const t of types) {
        try {
            const value = run(t, def(t), helpers(t));
            const empty = value === undefined || value === null || value === false || value === 0 || value === ""
                || (Array.isArray(value) && !value.length);
            if (!empty) rows.push({ type: t, value });
        } catch (e) {
            errors.set(String((e as Error).message), t);
        }
    }

    if (opts.tally) {
        const counts = new Map<string, number>();
        for (const { value } of rows) {
            for (const v of Array.isArray(value) ? value : [value]) counts.set(show(v), (counts.get(show(v)) ?? 0) + 1);
        }
        const sorted = [...counts].sort((a, b) => b[1] - a[1]);
        if (opts.json) console.log(JSON.stringify(Object.fromEntries(sorted), null, 1));
        else for (const [v, n] of sorted) console.log(`${String(n).padStart(5)}  ${v}`);
    } else if (opts.count) {
        console.log(rows.length);
    } else if (opts.json) {
        console.log(JSON.stringify(rows, null, 1));
    } else {
        const limit = typeof opts.limit === "string" ? Number(opts.limit) : Infinity;
        for (const { type, value } of rows.slice(0, limit)) {
            console.log(value === true ? type : `${type.padEnd(32)} ${show(value)}`);
        }
        if (rows.length > limit) console.log(`... ${rows.length - limit} more`);
    }
    if (!opts.tally && !opts.count) console.log(`${rows.length}/${types.length} match`);
    for (const [msg, t] of errors) console.log(`error (first at ${t}): ${msg}`);
    return 0;
}
