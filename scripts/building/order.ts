// Spawn order of a building's children is not just bookkeeping: it decides
// 1. which object a bullet or melee hit lands on when two colliders share a face
//    (hits sort by distance, ties keep grid insertion order = spawn order), and
// 2. which of two overlapping sprites on the same zIdx and scale draws on top
//    (the client sorts by zIdx, scale, then object id).
// `diff` compares children as a set, so this module reports those two kinds of
// order changes separately.
// Not checked: movement. The server pushes a player out of obstacles one by one, but
// visits grid cells (16 units) before spawn order, so that order already depends on
// where a building lands on the map; it shifts a player grinding into a corner by at
// most ~0.1 units per tick.
import type { ObstacleDef } from "../../packages/shared/defs/mapObjects/obstacles/obstacleDefs.ts";
import type { AABB } from "../../packages/shared/utils/coldet.ts";
import { collider } from "../../packages/shared/utils/collider.ts";
import { math } from "../../packages/shared/utils/math.ts";
import { MapObjectDefs } from "./defs.ts";
import { canon } from "./diff.ts";

interface Child {
    type: unknown;
    pos: { x: number; y: number };
    ori: number;
    scale: number;
    layer?: number;
}

interface Placed {
    key: string;
    label: string;
    def: ObstacleDef;
    box: AABB;
    layer: number;
}

const EPS = 1e-6;

function placed(child: Child): Placed | undefined {
    if (typeof child.type !== "string" || !MapObjectDefs.typeExists(child.type)) return undefined;
    const def = MapObjectDefs.typeToDef(child.type);
    if (def.type !== "obstacle") return undefined;
    const box = collider.toAabb(
        collider.transform(def.collision, child.pos as never, math.oriToRad(child.ori), child.scale),
    );
    return {
        key: canon(child),
        label: `${child.type}@${child.pos.x},${child.pos.y}`,
        def,
        box,
        layer: child.layer ?? 0,
    };
}

function overlap(a: AABB, b: AABB) {
    return {
        x: Math.min(a.max.x, b.max.x) - Math.max(a.min.x, b.min.x),
        y: Math.min(a.max.y, b.max.y) - Math.max(a.min.y, b.min.y),
    };
}

/** What a hit on the obstacle does: if two differ, which one is hit first matters. */
function hitOutcome(def: ObstacleDef) {
    const { material, destructible, reflectBullets, height, collidable, hitParticle, sound } = def;
    return canon({ material, destructible, reflectBullets, height, collidable, hitParticle, sound });
}

/**
 * Two box colliders tie for hits when they overlap and share a face line over a
 * positive length: a shot into that stretch reaches both at the same distance.
 */
function sharesFace(a: Placed, b: Placed) {
    if (a.def.collision.type !== collider.Type.Aabb || b.def.collision.type !== collider.Type.Aabb) return false;
    const o = overlap(a.box, b.box);
    if (o.x <= EPS || o.y <= EPS) return false;
    const same = (x: number, y: number) => Math.abs(x - y) < EPS;
    return same(a.box.min.x, b.box.min.x) || same(a.box.max.x, b.box.max.x) || same(a.box.min.y, b.box.min.y)
        || same(a.box.max.y, b.box.max.y);
}

function hitTie(a: Placed, b: Placed) {
    if (a.layer !== b.layer || !sharesFace(a, b)) return false;
    // Identical indestructible obstacles react the same whichever is hit.
    return a.def.destructible || b.def.destructible || hitOutcome(a.def) !== hitOutcome(b.def);
}

/** Sprites approximated by collider boxes; good enough to find window/wall-end stacks. */
function drawStack(a: Placed, b: Placed, sa: number, sb: number) {
    if (!a.def.img?.sprite || !b.def.img?.sprite) return false;
    if (a.layer !== b.layer || (a.def.img.zIdx ?? 0) !== (b.def.img.zIdx ?? 0) || sa !== sb) return false;
    const o = overlap(a.box, b.box);
    return o.x > EPS && o.y > EPS;
}

/** Order changes between two child lists of the same building, as readable lines. */
export function orderChanges(before: Child[], after: Child[]): string[] {
    const index = (list: Child[]) => {
        const m = new Map<string, number>();
        list.forEach((c, i) => {
            const k = canon(c);
            if (!m.has(k)) m.set(k, i);
        });
        return m;
    };
    const ib = index(before);
    const ia = index(after);
    const kids = before.flatMap((c) => {
        const p = placed(c);
        return p && ia.has(p.key) ? [{ p, scale: c.scale }] : [];
    });
    const out: string[] = [];
    for (let i = 0; i < kids.length; i++) {
        for (let j = i + 1; j < kids.length; j++) {
            const a = kids[i];
            const b = kids[j];
            if (a.p.key === b.p.key) continue;
            const wasFirst = ib.get(a.p.key)! < ib.get(b.p.key)!;
            if (wasFirst === ia.get(a.p.key)! < ia.get(b.p.key)!) continue;
            const [first, second] = wasFirst ? [a.p, b.p] : [b.p, a.p];
            if (hitTie(a.p, b.p)) out.push(`hit order: ${first.label} was hit before ${second.label}, now after`);
            else if (drawStack(a.p, b.p, a.scale, b.scale)) {
                out.push(`draw order: ${second.label} was drawn over ${first.label}, now under`);
            }
        }
    }
    return out.sort((x, y) => Number(y.startsWith("hit")) - Number(x.startsWith("hit")));
}
