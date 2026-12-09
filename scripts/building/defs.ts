import { Atlases } from "../../apps/client/atlas-builder/atlasDefs.ts";
import { type Atlas, MapDefs } from "../../packages/shared/defs/mapDefs.ts";
import type { MapObjectDef } from "../../packages/shared/defs/mapObjectDefs.ts";
import { MapObjectDefs } from "../../packages/shared/defs/register.ts";
import { collider } from "../../packages/shared/utils/collider.ts";
import { mapHelpers } from "../../packages/shared/utils/mapHelpers.ts";

export { MapObjectDefs };

export function allTypes(): string[] {
    return MapObjectDefs.getAllTypes().filter((t) => t !== "");
}

export function def(type: string): MapObjectDef {
    return MapObjectDefs.typeToDef(type);
}

/** Bounding box size at ori 0 (random child types resolve randomly). */
export function size(type: string) {
    const a = collider.toAabb(mapHelpers.getBoundingCollider(type));
    return { w: +(a.max.x - a.min.x).toFixed(2), h: +(a.max.y - a.min.y).toFixed(2), min: a.min, max: a.max };
}

// Sprite name "map-sink-01.img" <- atlas image "map/map-sink-01.svg".
const spriteToAtlases = new Map<string, Atlas[]>();
for (const [atlas, atlasDef] of Object.entries(Atlases) as Array<[Atlas, { images: string[] }]>) {
    for (const image of atlasDef.images) {
        const name = `${image.split("/").pop()!.replace(/\.(svg|png)$/, "")}.img`;
        spriteToAtlases.set(name, [...(spriteToAtlases.get(name) ?? []), atlas]);
    }
}

export function spriteAtlases(sprite: string): Atlas[] {
    return [...new Set(spriteToAtlases.get(sprite) ?? [])];
}

export function mapAtlases(map: string): Atlas[] {
    const mapDef = MapDefs[map as keyof typeof MapDefs];
    if (!mapDef) throw new Error(`Unknown map ${map}; maps: ${Object.keys(MapDefs).join(", ")}`);
    return mapDef.assets.atlases;
}

/** Every sprite an object draws by itself (not its children). */
export function ownSprites(type: string): string[] {
    const d = def(type);
    if (d.type === "building") return [...d.floor.imgs, ...d.ceiling.imgs].map((i) => i.sprite);
    if (d.type === "obstacle") return [d.img.sprite, d.img.residue].filter((s): s is string => !!s && s !== "none");
    if (d.type === "decal") return [d.img.sprite];
    return [];
}

/** False for sprites every map can draw: generated ones, or none. */
export function spriteNeedsAtlas(sprite: string) {
    // gen-* sprites are in the `generated` atlas, which every map loads.
    return !!sprite && sprite !== "none" && !sprite.startsWith("gen-");
}

export type Kind =
    | "wall"
    | "door"
    | "window"
    | "loot"
    | "obstacle"
    | "decal"
    | "building"
    | "structure"
    | "loot_spawner";

export function kind(type: string): Kind {
    const d = def(type);
    if (d.type !== "obstacle") return d.type;
    if (d.isWall) return "wall";
    if (d.door) return "door";
    if (d.isWindow) return "window";
    return "obstacle";
}

/** Types placed inside a building, flattening weighted random picks. */
export function childTypes(type: string): string[] {
    const d = def(type);
    const out = new Set<string>();
    const children: Array<{ type?: string | Record<string, number> }> = [];
    if (d.type === "building") children.push(...d.mapObjects);
    if (d.type === "structure") children.push(...d.layers);
    for (const child of children) {
        const t = child.type;
        if (!t) continue;
        for (const name of typeof t === "string" ? [t] : Object.keys(t)) if (name) out.add(name);
    }
    return [...out];
}

let parents: Map<string, Set<string>> | undefined;

/** Types that directly contain this one (as a building child or a structure layer). */
export function parentsOf(type: string): string[] {
    withAncestors(type);
    return [...(parents!.get(type) ?? [])];
}

/** Types this one replaces on some map (`mapGen.spawnReplacements`, e.g. snow variants). */
export function replacedBy(type: string): string[] {
    const out = new Set<string>();
    for (const m of Object.values(MapDefs)) {
        const replacements = (m.mapGen as { spawnReplacements?: Array<Record<string, string>> }).spawnReplacements
            ?? [];
        for (const table of replacements) {
            for (const [from, to] of Object.entries(table)) if (to === type) out.add(from);
        }
    }
    return [...out];
}

/** The type plus everything that contains it (complexes, structures). */
function withAncestors(type: string): Set<string> {
    if (!parents) {
        parents = new Map();
        for (const t of allTypes()) {
            for (const c of childTypes(t)) parents.set(c, (parents.get(c) ?? new Set()).add(t));
        }
    }
    const out = new Set([type]);
    const todo = [type];
    while (todo.length) {
        for (const p of parents.get(todo.pop()!) ?? []) {
            if (!out.has(p)) {
                out.add(p);
                todo.push(p);
            }
        }
    }
    return out;
}

/** Maps whose generation mentions the type or anything containing it. */
export function mapsSpawning(type: string): string[] {
    const names = withAncestors(type);
    return Object.entries(MapDefs)
        .filter(([, m]) => {
            const gen = JSON.stringify(m.mapGen);
            return [...names].some((n) => gen.includes(`"${n}"`));
        })
        .map(([name]) => name);
}
