import { TeamMode } from "@survev/shared/gameConfig.ts";
import { expect, test } from "bun:test";
import { GameWorkerManager } from "../src/game/gameWorkerManager.ts";
import { workerFactory } from "../src/game/workerHost.ts";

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
        const pool = new GameWorkerManager(workerFactory(mode), ports);
        try {
            const worker = await pool.findGame(request);
            expect(worker?.state).toBe("Running");
            expect(worker?.gameData.canJoin).toBeTrue();
            await pool.shutdown();
            await worker!.host.exited;
            expect(pool.games.size).toBe(0);
            expect(await pool.findGame(request)).toBeUndefined();
        } finally {
            await pool.shutdown();
        }
    }, 10000);
}

test("a silent thread leaves matchmaking before its port is reused", async () => {
    const pool = new GameWorkerManager(workerFactory("thread"), ports);
    try {
        const first = (await pool.findGame(request))!;
        first.lastMsgTime = Date.now() - 11000;
        pool.tick();
        expect(pool.games.has(first.port)).toBeFalse();
        await first.host.exited;
        const second = (await pool.findGame(request))!;
        expect(second.port).toBe(first.port);
        expect(second.gameData.id).not.toBe(first.gameData.id);
    } finally {
        await pool.shutdown();
    }
}, 10000);
