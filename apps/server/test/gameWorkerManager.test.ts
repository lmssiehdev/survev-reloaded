import { HandleState } from "@survev/game/gamePool.ts";
import { TeamMode } from "@survev/shared/gameConfig.ts";
import { expect, test } from "bun:test";
import { GameWorkerManager } from "../src/game/gameWorkerManager.ts";

const request = {
    region: "local",
    version: 0,
    teamMode: TeamMode.Solo,
    mapName: "test_normal",
    autoFill: false,
    playerData: [{ joinToken: "test", userId: null, ip: "127.0.0.1" }],
};

// Port zero asks the OS for an unused port. No external API or game client is needed.
const ports = { firstGamePort: 0, maxGames: 1 };

for (const mode of ["thread", "process"] as const) {
    test(`${mode} receives creation during startup and exits on manager shutdown`, async () => {
        const pool = new GameWorkerManager(mode, ports);
        try {
            const worker = await pool.findGame(request);
            expect(worker?.state).toBe(HandleState.Running);
            expect(worker?.gameData.canJoin).toBeTrue();
            await pool.shutdown();
            await worker!.exited;
            expect(pool.games).toHaveLength(0);
            expect(pool.gameById.size).toBe(0);
            expect(await pool.findGame(request)).toBeUndefined();
        } finally {
            await pool.shutdown();
        }
    }, 10000);
}

test("a silent thread leaves matchmaking before its port is reused", async () => {
    const pool = new GameWorkerManager("thread", ports);
    try {
        const first = (await pool.findGame(request))!;
        first.lastMsgTime = Date.now() - 11000;
        pool.tick();
        expect(pool.getById(first.gameData.id)).toBeUndefined();
        await first.exited;
        const second = (await pool.findGame(request))!;
        expect(second.port).toBe(first.port);
        expect(second.gameData.id).not.toBe(first.gameData.id);
    } finally {
        await pool.shutdown();
    }
}, 10000);
