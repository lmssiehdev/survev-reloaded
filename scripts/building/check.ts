import { checkBuilding, checkStructure } from "../../packages/shared/defs/mapObjects/buildings/layout/check.ts";
import {
    allTypes,
    childTypes,
    def,
    mapAtlases,
    MapObjectDefs,
    mapsSpawning,
    ownSprites,
    spriteAtlases,
    spriteNeedsAtlas,
} from "./defs.ts";

/** Sprites of a building and everything in it (child buildings and structure layers too). */
function spritesUsed(type: string, seen = new Set<string>()): Map<string, string> {
    const out = new Map<string, string>(); // sprite -> type that draws it
    if (seen.has(type) || !MapObjectDefs.typeExists(type)) return out;
    seen.add(type);
    for (const s of ownSprites(type)) out.set(s, type);
    for (const child of childTypes(type)) {
        for (const [s, t] of spritesUsed(child, seen)) out.set(s, t);
    }
    return out;
}

/**
 * building check [types...] [--map m]
 * Checks each type and every building and structure inside it (a complex down to
 * its basement rooms). No types: every building and structure. Fails on furniture inside walls, broken puzzles, stairs
 * into walls and sprites a map doesn't load (they render blank). Sprites are
 * checked against every map that spawns the building (`main` if none does), or --map.
 */
export function check(args: string[], opts: Record<string, string | true>) {
    const roots = args.length ? args : allTypes().filter((t) => ["building", "structure"].includes(def(t).type));
    const types: string[] = [];
    const visit = (t: string) => {
        // Unknown types are reported by their parent's check, not looked up here.
        if (types.includes(t) || !MapObjectDefs.typeExists(t) || !["building", "structure"].includes(def(t).type)) {
            return;
        }
        types.push(t);
        childTypes(t).forEach(visit);
    };
    roots.forEach(visit);
    let failed = 0;
    for (const type of types) {
        const d = def(type);
        const { problems, notes } = d.type === "building" ? checkBuilding(type) : checkStructure(type);
        const spawnedOn = mapsSpawning(type);
        let maps = spawnedOn.length ? spawnedOn : ["main"];
        if (typeof opts.map === "string") maps = [opts.map];
        for (const map of maps) {
            const loaded = mapAtlases(map);
            for (const [sprite, owner] of spritesUsed(type)) {
                if (!spriteNeedsAtlas(sprite) || spriteAtlases(sprite).some((a) => loaded.includes(a))) continue;
                const where = spriteAtlases(sprite).join(", ") || "no atlas";
                const msg = `${owner} draws ${sprite}, which ${map} doesn't load (only in: ${where})`;
                // Not placed by map generation (airdrops, replacements): `main` is only a guess.
                if (spawnedOn.length || typeof opts.map === "string") problems.push(msg);
                else notes.push(`${msg}; not placed by any map's generation, pass --map to check one`);
            }
        }
        const on = spawnedOn.length ? `spawns on ${spawnedOn.join(", ")}` : "not spawned by any map";
        console.log(`${problems.length ? "✗" : "✓"} ${type}  (${on})`);
        for (const p of problems) console.log(`    ${p}`);
        for (const n of notes) console.log(`    note: ${n}`);
        if (problems.length) failed++;
    }
    console.log(`${types.length} checked, ${failed} with problems`);
    return failed ? 1 : 0;
}
