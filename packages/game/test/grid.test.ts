import { collider } from "@survev/shared/utils/collider.ts";
import { v2 } from "@survev/shared/utils/v2.ts";
import { expect, test } from "bun:test";
import { CircleQuery, Grid, HashGrid } from "../grid.ts";

test("grid queries overwrite reused results and deduplicate only across cells", () => {
    const grid = new Grid(64, 64);
    function add(id: number, x: number) {
        const obj = {
            __id: id,
            __onGrid: false,
            __gridBounds: { min: v2.create(-1), max: v2.create(-1) },
            pos: v2.create(x, 8),
            bounds: collider.createAabb(v2.create(-1), v2.create(1)),
        };
        grid.idToObj[id] = obj;
        grid.addObject(obj);
        return obj;
    }
    const right = add(1, 24);
    const both = add(2, 16);
    const left = add(3, 8);
    const out = grid.intersectCollider(collider.createCircle(v2.create(15, 8), 1));
    expect(out).toEqual([both, left, right]);
    grid.intersectCollider(collider.createAabb(v2.create(16, 0), v2.create(31, 15)), out);
    expect(out).toEqual([right, both]);
    grid.intersectPos(v2.create(40, 8), out);
    expect(out).toEqual([]);
});

test("movement queries refresh on changes to any covered cell or the query bounds", () => {
    const grid = new Grid(64, 64);
    const cache = new CircleQuery();
    const pos = v2.create(16, 16);
    const out = grid.intersectPos(pos);
    const refresh = () => grid.refreshCircle(pos, 2, cache, out);
    expect(refresh()).toBeTrue();
    expect(refresh()).toBeFalse();

    const obj = {
        __id: 1,
        __onGrid: false,
        __gridBounds: { min: v2.create(-1), max: v2.create(-1) },
        pos: v2.create(40, 40),
        bounds: collider.createAabb(v2.create(-1), v2.create(1)),
    };
    grid.idToObj[1] = obj;
    grid.addObject(obj);
    expect(refresh()).toBeFalse();
    obj.pos = v2.create(16, 15);
    grid.updateObject(obj);
    expect(refresh()).toBeTrue();
    expect(out).toEqual([obj]);
    expect(refresh()).toBeFalse();
    pos.x = 8;
    expect(refresh()).toBeTrue();
    expect(out).toEqual([obj]);
    obj.pos.x = 20;
    grid.updateObject(obj);
    expect(refresh()).toBeTrue();
    expect(out).toEqual([]);
});

function item(name: string, x: number, y = 8) {
    return { name, pos: v2.create(x, y), lootRad: 1, destroyed: false };
}

test("loot visits all shared cells in row order and uses current array entries", () => {
    const grid = new HashGrid<ReturnType<typeof item>>(128, 128, 16);
    // The pair straddles the boundary between cells 31 and 39 in different bitset words.
    const loots = [item("a", 120, 64), item("b", 120, 64), item("c", 120, 56), item("d", 120, 72)];
    function pairs() {
        const result: string[] = [];
        grid.check(loots, (a, b) => result.push(a.name + b.name));
        return result;
    }

    expect(pairs()).toEqual(["ab", "ac", "bc", "ab", "ad", "bd"]);
    loots[0] = item("e", 120, 64);
    expect(pairs()).toEqual(["eb", "ec", "bc", "eb", "ed", "bd"]);
    loots[1].destroyed = true;
    expect(pairs()).toEqual(["ec", "ed"]);
    loots.splice(1, 1);
    expect(pairs()).toEqual(["ec", "ed"]);
    loots[0].pos.x = 8;
    expect(pairs()).toEqual([]);
    loots[0].lootRad = 110;
    expect(pairs()).toEqual(["ec", "ed"]);
});

test("loot resolves the original cell list for the entire tick, then picks up movement", () => {
    const grid = new HashGrid<ReturnType<typeof item>>(32, 16, 16);
    const loots = [item("a", 16), item("b", 16)];
    const positions: number[] = [];
    function resolve() {
        grid.check(loots, (a) => {
            positions.push(a.pos.x);
            a.pos.x = 8;
        });
    }
    resolve();
    expect(positions).toEqual([16, 8]);
    resolve();
    expect(positions).toEqual([16, 8, 8]);
});
