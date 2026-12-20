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
}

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
});
