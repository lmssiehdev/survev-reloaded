import { TeamMode } from "@survev/shared/gameConfig.ts";
import { collider } from "@survev/shared/utils/collider.ts";
import { v2 } from "@survev/shared/utils/v2.ts";
import { expect, test } from "bun:test";
import { createGame } from "./gameTestHelpers.ts";

for (const type of ["stone_01", "crate_01"]) {
    test(`movement catches a ${type} reached partway through a tick`, () => {
        const game = createGame(TeamMode.Solo, "test_normal");
        const player = game.playerBarn.addTestPlayer({});
        const center = v2.copy(player.pos);
        const obstacle = game.map.genObstacle(type, center, 0, 0, 1);
        const edge = collider.toAabb(obstacle.collider).min.x;
        player.pos.x = edge - player.rad - 0.05;
        game.grid.updateObject(player);
        player.moveRight = true;

        player.update(0.01);

        expect(player.pos.x).toBeCloseTo(edge - player.rad - 0.001, 6);
    });

    test(`movement detects a ${type} changing size without crossing a cell boundary`, () => {
        const game = createGame(TeamMode.Solo, "test_normal");
        const player = game.playerBarn.addTestPlayer({ pos: v2.create(72, 72) });
        const obstacle = game.map.genObstacle(type, v2.create(74.5, 72), 0, 0, 1);
        obstacle.scale = obstacle.minScale;
        obstacle.updateCollider();
        const cells = structuredClone(obstacle.__gridBounds);
        player.update(0.01);
        expect(player.pos.x).toBe(72);

        obstacle.regrow();
        expect(obstacle.__gridBounds).toEqual(cells);
        player.update(0.01);
        const edge = collider.toAabb(obstacle.collider).min.x;
        expect(player.pos.x).toBeCloseTo(edge - player.rad - 0.001, 6);
    });

    test(`movement reaches a ${type} after several ticks in the same cell`, () => {
        const game = createGame(TeamMode.Solo, "test_normal");
        const player = game.playerBarn.addTestPlayer({ pos: v2.create(72, 72) });
        const obstacle = game.map.genObstacle(type, v2.create(72, 68), 0, 0, 1);
        const edge = collider.toAabb(obstacle.collider).max.y;
        player.moveDown = true;

        for (let i = 0; i < 20; i++) player.update(0.01);

        expect(player.pos.y).toBeCloseTo(edge + player.rad + 0.001, 6);
    });
}

test("cached clearance accounts for obstacles that become collidable without moving", () => {
    const game = createGame(TeamMode.Solo, "test_normal");
    const player = game.playerBarn.addTestPlayer({ pos: v2.create(72, 72) });
    const rock = game.map.genObstacle("stone_01", v2.create(70, 72), 1, 0, 1);
    rock.collidable = false;
    player.update(0.01);
    expect(player.pos.x).toBe(72);

    rock.collidable = true;
    player.update(0.01);
    expect(player.pos.x).toBe(72);

    rock.layer = 0;
    player.update(0.01);
    const edge = collider.toAabb(rock.collider).max.x;
    expect(player.pos.x).toBeCloseTo(edge + player.rad + 0.001, 6);
});

test("a collision can push a player into an obstacle outside the initial movement", () => {
    const game = createGame(TeamMode.Solo, "test_normal");
    const player = game.playerBarn.addTestPlayer({});
    const start = v2.copy(player.pos);
    game.map.genObstacle("stone_01", v2.add(start, v2.create(-1, 0)), 0, 0, 1);
    const crate = game.map.genObstacle("crate_01", v2.add(start, v2.create(4, 0)), 0, 0, 1);
    player.moveRight = true;

    player.update(0.01);

    const edge = collider.toAabb(crate.collider).min.x;
    expect(player.pos.x).toBeCloseTo(edge - player.rad - 0.001, 6);
});

test("auto-open doors still detect players with obstacle collisions disabled", () => {
    const game = createGame(TeamMode.Solo, "test_normal");
    const player = game.playerBarn.addTestPlayer({});
    const door = game.map.genObstacle("lab_door_01", v2.copy(player.pos), 0, 0, 1);
    player.debug.noClip = true;
    expect(door.door?.open).toBe(false);

    player.update(0.01);

    expect(door.door?.open).toBe(true);
});

test("cached movement sees insertions, collision changes and removals in the same cell", () => {
    const game = createGame(TeamMode.Solo, "test_normal");
    const player = game.playerBarn.addTestPlayer({ pos: v2.create(72, 72) });
    player.update(0.01);
    const rock = game.map.genObstacle("stone_01", v2.create(73, 72), 0, 0, 1);
    player.update(0.01);
    expect(player.pos.x).toBeLessThan(72);

    rock.collidable = false;
    player.pos.x = 72;
    player.update(0.01);
    expect(player.pos.x).toBe(72);

    rock.collidable = true;
    game.grid.remove(rock);
    player.update(0.01);
    expect(player.pos.x).toBe(72);
});

test("building occupancy finds players across the small-match threshold", () => {
    const game = createGame(TeamMode.Solo, "test_normal");
    const cabin = game.map.genBuilding("cabin_01", v2.create(64, 64), 0, 0);
    const player = game.playerBarn.addTestPlayer({ pos: v2.create(64, 64) });
    cabin.update(0.01);
    expect(cabin.occupied).toBeTrue();

    for (let i = 0; i < 19; i++) game.playerBarn.addTestPlayer({ pos: v2.create(12, 12) });
    player.layer = 1;
    cabin.update(0.01);
    expect(cabin.occupied).toBeFalse();
    player.layer = 0;
    cabin.update(0.01);
    expect(cabin.occupied).toBeTrue();

    v2.set(player.pos, v2.create(12, 12));
    game.grid.updateObject(player);
    cabin.update(0.01);
    expect(cabin.occupied).toBeFalse();
    v2.set(player.pos, v2.create(64, 64));
    game.grid.updateObject(player);
    cabin.update(0.01);
    expect(cabin.occupied).toBeTrue();
    game.grid.remove(player);
    cabin.update(0.01);
    expect(cabin.occupied).toBeFalse();
});

test("ground queries honor cell order, layers and live decal changes", () => {
    const game = createGame(TeamMode.Solo, "test_normal");
    const pos = v2.copy(game.map.center);
    const a = game.map.genBuilding("cabin_01", pos, 0, 0);
    const b = game.map.genBuilding("cabin_01", pos, 0, 0);
    a.surfaces = [{ type: "wood", colliders: [collider.createCircle(pos, 2)] }];
    b.surfaces = [{ type: "water", colliders: [collider.createCircle(pos, 2)] }];
    const check = (type: string) => {
        expect(game.map.getGroundSurface(pos, 0).type).toBe(type);
        expect(game.map.isOnWater(pos, 0)).toBe(type === "water");
    };
    check("water");
    game.grid.remove(a);
    game.grid.addObject(a);
    check("wood");
    const decal = game.decalBarn.addDecal("decal_bathhouse_pool_01", pos, 1);
    check("wood");
    decal.layer = 0;
    check("water");
    decal.destroy();
    check("wood");
});

test("inland water shortcut agrees with the exact shore polygon through the boundary strip", () => {
    const { map } = createGame(TeamMode.Solo, "test_normal");
    for (const point of map.terrain.shore) {
        for (const offset of [-4, 0, 4]) {
            const pos = v2.create(point.x + offset, point.y + offset);
            expect(map.isOnWater(pos, 0)).toBe(!map.shoreBands.contains(pos.x, pos.y));
        }
    }
});
