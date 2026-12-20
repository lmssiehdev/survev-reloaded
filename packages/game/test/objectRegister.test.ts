import { TeamMode } from "@survev/shared/gameConfig.ts";
import { v2 } from "@survev/shared/utils/v2.ts";
import { expect, test } from "bun:test";
import { createGame } from "./gameTestHelpers.ts";

test("dirty slots preserve registry order, coalesce changes and follow swaps on deletion", () => {
    const game = createGame(TeamMode.Solo, "test_normal");
    const register = game.objectRegister;
    const rocks = Array.from({ length: 40 }, () => game.map.genObstacle("stone_01", v2.create(72, 72), 0, 0, 1));
    game.netSync();

    rocks[39].setPartDirty();
    rocks[12].setDirty();
    rocks[12].destroy();
    rocks[0].setPartDirty();
    rocks[0].setDirty();
    rocks[0].setPartDirty();
    game.netSync();
    expect(register.dirtyIds).toEqual([rocks[0].__id, rocks[39].__id]);

    // The last object took slot 12, so it must now serialize before slot 13.
    rocks[13].setDirty();
    rocks[39].setPartDirty();
    game.netSync();
    expect(register.dirtyIds).toEqual([rocks[39].__id, rocks[13].__id]);
    game.netSync();
    expect(register.dirtyIds).toEqual([]);
});
