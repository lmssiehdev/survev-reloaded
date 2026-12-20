import type { FindGamePrivateBody } from "@survev/contracts";
import { TeamMode } from "@survev/shared/gameConfig.ts";
import { afterEach, expect, test } from "bun:test";
import { type GameWorker, GameWorkerManager } from "../src/game/gameWorkerManager.ts";
import { ProcessMsgType, type WorkerCommand, type WorkerReport } from "../src/game/workerMessages.ts";

const pools: GameWorkerManager[] = [];
afterEach(async () => {
    for (const pool of pools.splice(0)) await pool.shutdown();
});

function fixture(maxGames = 2) {
    const sent: WorkerCommand[][] = [];
    const exits: PromiseWithResolvers<{ code: number }>[] = [];
    const killed: Array<[number, boolean]> = [];
    const pool = new GameWorkerManager(port => {
        const exit = Promise.withResolvers<{ code: number }>();
        exits[port] = exit;
        sent[port] = [];
        return {
            props: { port },
            send(msg) {
                sent[port].push(msg);
                if (msg.type === ProcessMsgType.Shutdown) exit.resolve({ code: 0 });
            },
            terminate(unresponsive) {
                killed.push([port, unresponsive]);
                exit.resolve({ code: 1 });
            },
            exited: exit.promise,
        };
    }, { firstGamePort: 0, maxGames });
    pools.push(pool);
    return { pool, sent, exits, killed };
}

function report(worker: GameWorker, data: { canJoin?: boolean; stopped?: boolean } = {}) {
    worker.report({ type: ProcessMsgType.UpdateData, ...worker.gameData, canJoin: true, ...data });
}

function findBody(teamMode = TeamMode.Solo, joinToken = "token"): FindGamePrivateBody {
    return {
        region: "local",
        version: 0,
        autoFill: true,
        mapName: "main",
        teamMode,
        playerData: [{ joinToken, userId: null, ip: "127.0.0.1" }],
    };
}

test("findGame creates a game and answers once it can be joined", async () => {
    const { pool, sent } = fixture();

    const found = pool.findGame(findBody());
    const handle = pool.games.get(0)!;
    expect(handle.state).toBe("CreatingGame");
    expect(sent[handle.port].map(m => m.type)).toEqual([ProcessMsgType.Create]);

    report(handle, {});

    expect(await found).toBe(handle);
    expect(handle.state).toBe("Running");
    expect(sent[handle.port].at(-1)).toMatchObject({
        type: ProcessMsgType.AddJoinToken,
        tokens: [{ joinToken: "token" }],
    });
    expect(pool.games.get(handle.port)).toBe(handle);
});

test("findGame joins a game of the same mode and creates one for another mode", async () => {
    const { pool } = fixture();

    const first = pool.findGame(findBody());
    const second = pool.findGame(findBody());
    const duo = pool.findGame(findBody(TeamMode.Duo));
    expect(pool.games.size).toBe(2);

    for (const handle of pool.games.values()) report(handle, {});

    expect(await first).toBe(pool.games.get(0)!);
    expect(await second).toBe(pool.games.get(0)!);
    expect(await duo).toBe(pool.games.get(1)!);
});

test("findGame answers undefined when there's no room or the runner dies", async () => {
    const { pool, exits } = fixture(1);
    const found = pool.findGame(findBody());
    expect(await pool.findGame(findBody(TeamMode.Duo))).toBeUndefined();
    exits[0].resolve({ code: 1 });
    expect(await found).toBeUndefined();
});

test("A stopped game's runner is reused for the next game", async () => {
    const { pool } = fixture();
    const found = pool.findGame(findBody());
    const handle = pool.games.get(0)!;
    report(handle, {});
    await found;
    const oldId = handle.gameData.id;

    report(handle, { canJoin: false, stopped: true });
    expect(handle.state).toBe("Idle");

    expect(pool.newGame({ mapName: "main", teamMode: TeamMode.Duo })).toBe(handle);
    expect(pool.games.size).toBe(1);
    expect(handle.reusedCount).toBe(2);
    expect(handle.gameData.id).not.toBe(oldId);
    expect(pool.games.get(handle.port)).toBe(handle);
});

test("tick kills runners that went silent or idled for too long", () => {
    const { pool, killed } = fixture(5);
    const [silent, ...idle] = Array.from(
        { length: 5 },
        () => pool.newGame({ mapName: "main", teamMode: TeamMode.Solo })!,
    );
    silent.lastMsgTime = Date.now() - 11000;
    for (const worker of idle) {
        report(worker, { stopped: true });
        worker.stoppedTime = Date.now() - 61000;
    }
    pool.tick();
    expect(killed).toEqual([[silent.port, true], [idle[0].port, false]]);
    expect([...pool.games.values()]).toEqual(idle.slice(1));
});

test("findGamesWithPlayer hands out spectate tokens", async () => {
    const { pool, sent } = fixture();
    const found = pool.findGame(findBody());
    const handle = pool.games.get(0)!;
    report(handle, {});
    await found;
    handle.report({
        type: ProcessMsgType.UpdateData,
        ...handle.gameData,
        livingPlayers: [
            { id: 7, userId: "user", name: "a", disconnected: false },
            { id: 8, userId: "user", name: "b", disconnected: true },
        ],
    });

    const res = pool.findGamesWithPlayer({ filter: { type: "user_id", value: "user" } });

    expect(res).toEqual([{ joinToken: expect.stringMatching(/^[\w-]{22}$/), game: handle }]);
    expect(sent[handle.port].at(-1)).toMatchObject({
        type: ProcessMsgType.AddSpectateToken,
        token: res[0].joinToken,
        data: { playerId: 7 },
    });
});

test("concurrent parties reserve every seat before a worker reports ready", async () => {
    const { pool } = fixture();
    const squad = findBody(TeamMode.Squad);
    squad.playerData = Array.from({ length: 4 }, (_, i) => ({ ...squad.playerData[0], joinToken: String(i) }));
    const first = pool.findGame(squad);
    const handle = pool.games.get(0)!;
    expect(handle.availableSlots).toBe(76);

    const other = Array.from({ length: 77 }, (_, i) => pool.findGame(findBody(TeamMode.Squad, "solo" + i)));
    expect(pool.games.size).toBe(2);
    expect(handle.availableSlots).toBe(0);
    expect(pool.games.get(1)!.availableSlots).toBe(79);
    for (const worker of pool.games.values()) report(worker, {});
    expect(await first).toBe(handle);
    const results = await Promise.all(other);
    expect(results.filter(h => h === handle)).toHaveLength(76);
    expect(results[76]).toBe(pool.games.get(1)!);
    expect(handle.availableSlots).toBe(0);
});

test("a party that will not fit stays together on another worker", async () => {
    const { pool } = fixture();
    const duo = findBody(TeamMode.Duo);
    const first = pool.findGame(duo);
    const handle = pool.games.get(0)!;
    report(handle, {});
    await first;
    handle.availableSlots = 1;
    const second = pool.findGame({ ...duo, playerData: [...duo.playerData, { ...duo.playerData[0], joinToken: "2" }] });
    expect(handle.availableSlots).toBe(1);
    report(pool.games.get(1)!, {});
    expect(await second).toBe(pool.games.get(1)!);
});

test("late reports cannot route a reused or removed worker to a previous match", async () => {
    const { pool, sent, exits } = fixture();
    const first = pool.findGame(findBody());
    const handle = pool.games.get(0)!;
    const old: WorkerReport = { ...handle.gameData, type: ProcessMsgType.UpdateData, stopped: true };
    handle.report(old);
    expect(await first).toBeUndefined();

    const next = pool.findGame(findBody());
    const id = handle.gameData.id;
    handle.report(old);
    expect(pool.games.get(handle.port)).toBe(handle);
    expect(handle.gameData.id).toBe(id);
    expect(handle.state).toBe("CreatingGame");
    report(handle, {});
    expect(await next).toBe(handle);
    expect(sent[handle.port].at(-1)).toMatchObject({ type: ProcessMsgType.AddJoinToken, id });
    exits[0].resolve({ code: 1 });
    await handle.host.exited;
    handle.report(old);
    expect(pool.games.size).toBe(0);
});

test("shutdown releases every pending party without issuing tokens", async () => {
    const { pool, sent } = fixture(1);
    const requests = [pool.findGame(findBody()), pool.findGame(findBody())];
    await pool.shutdown();
    expect(await Promise.all(requests)).toEqual([undefined, undefined]);
    expect(sent[0].map(m => m.type)).toEqual([ProcessMsgType.Create, ProcessMsgType.Shutdown]);
});

test("a worker reused before the waiting party resumes cannot receive its old tokens", async () => {
    const { pool, sent } = fixture(1);
    const first = pool.findGame(findBody());
    const worker = pool.games.get(0)!;
    report(worker);
    report(worker, { stopped: true, canJoin: false });
    const next = pool.findGame(findBody(TeamMode.Solo, "new"));
    report(worker);
    expect(await first).toBeUndefined();
    expect(await next).toBe(worker);
    const joins = sent[0].filter(msg => msg.type === ProcessMsgType.AddJoinToken);
    expect(joins).toHaveLength(1);
    expect(joins[0]).toMatchObject({ id: worker.gameData.id, tokens: [{ joinToken: "new" }] });
});
