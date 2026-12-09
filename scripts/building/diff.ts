import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { allTypes, def, MapObjectDefs } from "./defs.ts";
import { orderChanges } from "./order.ts";

const DEFAULT_FILE = resolve(import.meta.dirname, "../../node_modules/.cache/building/snapshot.json");

interface Snapshot {
    ids: Record<string, number>;
    defs: Record<string, unknown>;
}

function take(): Snapshot {
    const ids: Record<string, number> = {};
    const defs: Record<string, unknown> = {};
    for (const type of allTypes()) {
        ids[type] = MapObjectDefs.typeToId(type);
        defs[type] = JSON.parse(JSON.stringify(def(type)));
    }
    return { ids, defs };
}

const json = (v: unknown) => JSON.stringify(v);
/** JSON with object keys sorted, so field order never counts as a difference. */
export const canon = (v: unknown): string =>
    JSON.stringify(v, (_k, x) =>
        x && typeof x === "object" && !Array.isArray(x)
            ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => a.localeCompare(b)))
            : x);
const sorted = (xs: unknown[]) => xs.map(canon).sort();

/**
 * A building def with what doesn't change gameplay normalized away:
 * children with no type and surfaces with no boxes are dropped, and children /
 * zoom regions are compared as sets.
 * Kept strict: the order of random-type children, and zoomRegions[0] (the
 * minimap draws it when a building has no map shapes). The child order that
 * matters (hit ties, sprite stacking) is checked by orderChanges.
 */
export function normalize(d: any) {
    if (d?.type !== "building") return d;
    const out = structuredClone(d);
    // Surfaces without boxes never match a point.
    // Back-to-back entries of one surface act as one (lookups go in order).
    const surfaces: any[] = [];
    for (const x of out.floor.surfaces.filter((x: any) => x.collision.length)) {
        const last = surfaces.at(-1);
        if (last && last.type === x.type && canon(last.data) === canon(x.data)) last.collision.push(...x.collision);
        else surfaces.push(x);
    }
    out.floor.surfaces = surfaces;
    const kids = out.mapObjects.filter((c: any) => c.type !== "");
    out.mapObjects = sorted(kids);
    out.randomChildren = kids.filter((c: any) => typeof c.type === "object").map(canon);
    const zoom = out.ceiling.zoomRegions;
    out.ceiling.firstZoomRegion = canon(zoom[0]);
    out.ceiling.zoomRegions = sorted(zoom);
    return out;
}

/** Paths where a and b differ, e.g. `ceiling.vision.dist`. */
export function differences(a: any, b: any, path = "", out: string[] = []): string[] {
    if (Bun.deepEquals(a, b)) return out;
    if (typeof a !== "object" || typeof b !== "object" || !a || !b || Array.isArray(a) !== Array.isArray(b)) {
        out.push(`${path || "(root)"}: ${json(a)?.slice(0, 120)} -> ${json(b)?.slice(0, 120)}`);
        return out;
    }
    if (Array.isArray(a) && a.every((x) => typeof x === "string") && b.every((x: unknown) => typeof x === "string")) {
        // Compared as multisets: a duplicate removed or added is a change too.
        const count = (xs: string[]) => xs.reduce((m, x) => m.set(x, (m.get(x) ?? 0) + 1), new Map<string, number>());
        const ca = count(a);
        const cb = count(b);
        for (const x of new Set([...a, ...b])) {
            const n = ca.get(x) ?? 0;
            const m = cb.get(x) ?? 0;
            if (n === m) continue;
            if (!m) out.push(`${path}: only before ${x.slice(0, 160)}`);
            else if (!n) out.push(`${path}: only after  ${x.slice(0, 160)}`);
            else out.push(`${path}: ${n}x -> ${m}x ${x.slice(0, 160)}`);
        }
        if (out.length === 0) out.push(`${path}: same items, different order`);
        return out;
    }
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
        differences(a[k], b[k], path ? `${path}.${k}` : k, out);
    }
    return out;
}

/**
 * building diff save [--file f]   snapshot every map object (ids + defs)
 * building diff [types...] [--file f] [--ids]   compare against the snapshot
 *   Network ids follow registry order and only matter within one build (client and
 *   server ship together), so they are compared only with --ids.
 */
export async function diff(args: string[], opts: Record<string, string | true>) {
    const file = typeof opts.file === "string" ? opts.file : DEFAULT_FILE;
    if (args[0] === "save") {
        mkdirSync(dirname(file), { recursive: true });
        const snap = take();
        await Bun.write(file, json(snap));
        console.log(`saved ${Object.keys(snap.ids).length} types to ${file}`);
        return 0;
    }
    const before: Snapshot = await Bun.file(file).json().catch(() => {
        throw new Error(`No snapshot at ${file}; run \`building diff save\` on the code you compare against`);
    });
    const now = take();
    const only = new Set(args);
    let changed = 0;
    for (const [type, id] of Object.entries(before.ids)) {
        if (only.size && !only.has(type)) continue;
        if (!(type in now.ids)) {
            console.log(`✗ ${type}: removed`);
            changed++;
            continue;
        }
        const old = before.defs[type] as any;
        const cur = now.defs[type] as any;
        const problems = differences(normalize(old), normalize(cur));
        if (old?.type === "building" && cur?.type === "building") {
            problems.push(...orderChanges(old.mapObjects, cur.mapObjects));
        }
        if (opts.ids && now.ids[type] !== id) problems.unshift(`network id ${id} -> ${now.ids[type]}`);
        if (problems.length) {
            changed++;
            console.log(`✗ ${type}`);
            for (const p of problems.slice(0, 12)) console.log(`    ${p}`);
            if (problems.length > 12) console.log(`    ... ${problems.length - 12} more`);
        }
    }
    const added = Object.keys(now.ids).filter((t) => !(t in before.ids));
    const checked = only.size || Object.keys(before.ids).length;
    console.log(
        `${checked} types checked, ${changed} changed${
            added.length ? `, ${added.length} new: ${added.join(" ")}` : ""
        }`,
    );
    return changed ? 1 : 0;
}
