import type { FindGamePrivateBody, SpectateGamePrivateBody } from "@survev/contracts";
import type { GameData } from "@survev/game/game.ts";
import type { GameMode } from "@survev/game/gameOptions.ts";
import { getLogger } from "@survev/logger/index.ts";
import { type MapDefKey, MapDefs } from "@survev/shared/defs/mapDefs.ts";
import { env } from "../env.ts";
import { workerFactory, type WorkerHost } from "./workerHost.ts";
import { ProcessMsgType, type WorkerReport } from "./workerMessages.ts";

const logger = getLogger(["game-server", "manager"]);

/** A port and host survive reuse. Readiness and reservations belong to a single match. */
export class GameWorker {
    readonly createdTime = Date.now();
    lastMsgTime = this.createdTime;
    stoppedTime = 0;
    reusedCount = 0;
    availableSlots = 0;
    gameData: GameData;
    pending?: PromiseWithResolvers<boolean>;
    stopping = false;

    constructor(readonly port: number, readonly host: WorkerHost, config: GameMode) {
        this.gameData = this.create(config);
    }

    get state() {
        return this.gameData.stopped ? "Idle" : this.pending ? "CreatingGame" : "Running";
    }

    reuse(config: GameMode) {
        this.gameData = this.create(config);
    }

    private create(config: GameMode): GameData {
        this.availableSlots = MapDefs[config.mapName].gameMode.maxPlayers;
        this.pending = Promise.withResolvers<boolean>();
        this.reusedCount++;
        return {
            id: crypto.randomUUID(),
            ...config,
            canJoin: false,
            stopped: false,
            aliveCount: 0,
            startedTime: 0,
            timeRunning: 0,
            livingPlayers: [],
        };
    }

    report(msg: WorkerReport) {
        if (msg.type === ProcessMsgType.UpdateData && msg.id !== this.gameData.id) return;
        this.lastMsgTime = Date.now();
        if (msg.type === ProcessMsgType.KeepAlive || this.gameData.stopped) return;

        this.gameData = msg;
        if (msg.stopped) this.stoppedTime = this.lastMsgTime;
        if (!this.pending || (!msg.canJoin && !msg.stopped)) return;
        this.pending.resolve(!msg.stopped);
        this.pending = undefined;
        if (this.reusedCount === 1 && !msg.stopped) {
            logger.info("game.proc.ready", {
                ...this.host.props,
                gameId: msg.id,
                ms: this.lastMsgTime - this.createdTime,
            });
        }
    }
}

export class GameWorkerManager {
    readonly games = new Map<number, GameWorker>();
    private readonly freePorts: number[];
    private timer?: ReturnType<typeof setInterval>;

    constructor(
        private readonly launch = workerFactory(env.GAME_WORKER_MODE),
        ports: Pick<typeof env, "firstGamePort" | "maxGames"> = env,
    ) {
        this.freePorts = Array.from({ length: ports.maxGames }, (_, i) => ports.firstGamePort + i);
        this.timer = setInterval(() => this.tick(), 5000).unref();
    }

    private spawn(config: GameMode) {
        const port = this.freePorts.shift();
        if (port === undefined) return;
        let worker: GameWorker;
        try {
            const host = this.launch(port, msg => worker.report(msg), err => {
                if (this.games.get(port) !== worker) return;
                logger.error("game.proc.error", { ...worker.host.props, err });
                this.retire(worker, "failed");
            });
            worker = new GameWorker(port, host, config);
        } catch (err) {
            this.freePorts.push(port);
            logger.error("game.proc.spawn_failed", { port, err });
            return;
        }

        this.games.set(port, worker);
        const { props, exited } = worker.host;
        logger.info("game.proc.spawn", props);
        void exited.then(exit => {
            const info = { ...props, ...exit, gameId: worker.gameData.id };
            if (worker.stopping) logger.info("game.proc.exit", info);
            else logger.error("game.proc.died", info);
            this.retire(worker, "exited");
            // Do not reassign the listening port until the host is actually gone.
            this.freePorts.push(port);
        });
        return worker;
    }

    private retire(worker: GameWorker, reason: "failed" | "unresponsive" | "stale" | "shutdown" | "exited") {
        if (!this.games.delete(worker.port)) return;
        worker.pending?.resolve(false);
        worker.stopping = reason === "shutdown" || reason === "stale";
        if (reason === "shutdown") worker.host.send({ type: ProcessMsgType.Shutdown });
        else if (reason !== "exited") worker.host.terminate(reason === "unresponsive");
    }

    tick(now = Date.now()) {
        const stale: GameWorker[] = [];
        for (const worker of this.games.values()) {
            if (now - worker.lastMsgTime > 10000) {
                logger.warn("game.proc.unresponsive", { ...worker.host.props, gameId: worker.gameData.id });
                this.retire(worker, "unresponsive");
                continue;
            }
            worker.host.send({ type: ProcessMsgType.KeepAlive });
            if (worker.gameData.stopped && now - worker.stoppedTime > 60000) stale.push(worker);
        }
        // Map iteration preserves spawn order. Keep the three newest warm hosts.
        for (const worker of stale.slice(0, -3)) {
            logger.info("game.proc.stale_kill", worker.host.props);
            this.retire(worker, "stale");
        }
    }

    newGame(config: GameMode) {
        if (!this.timer) return;
        let worker = this.games.values().find(w => w.gameData.stopped);
        if (worker) worker.reuse(config);
        else worker = this.spawn(config);
        if (!worker) return;
        worker.host.send({ type: ProcessMsgType.Create, id: worker.gameData.id, config });
        return worker;
    }

    async findGame(body: FindGamePrivateBody) {
        const size = body.playerData.length;
        const mapName = body.mapName as MapDefKey;
        const map = MapDefs[mapName];
        if (!map?.gameMode || !size || size > map.gameMode.maxPlayers) return;

        let worker: GameWorker | undefined;
        for (const candidate of this.games.values()) {
            const game = candidate.gameData;
            if (game.stopped || candidate.availableSlots < size || (!game.canJoin && !candidate.pending)) continue;
            if (game.teamMode !== body.teamMode || game.mapName !== mapName) continue;
            if (!worker || game.startedTime < worker.gameData.startedTime) worker = candidate;
        }
        worker ??= this.newGame({ mapName, teamMode: body.teamMode });
        if (!worker) return;

        // Reserve before yielding. All parties waiting for this match share one promise.
        worker.availableSlots -= size;
        const { id } = worker.gameData;
        if (worker.pending && !await worker.pending.promise) return;
        if (this.games.get(worker.port) !== worker || worker.gameData.id !== id || worker.gameData.stopped) return;
        worker.host.send({ type: ProcessMsgType.AddJoinToken, id, tokens: body.playerData, autoFill: body.autoFill });
        return worker;
    }

    findGamesWithPlayer({ filter }: SpectateGamePrivateBody) {
        const results = [];
        for (const game of this.games.values()) {
            if (game.state !== "Running") continue;
            for (const player of game.gameData.livingPlayers) {
                const value = filter.type === "user_id" ? player.userId : player.name;
                if (player.disconnected || value !== filter.value) continue;
                const joinToken = crypto.getRandomValues(new Uint8Array(16)).toBase64({
                    alphabet: "base64url",
                    omitPadding: true,
                });
                game.host.send({
                    type: ProcessMsgType.AddSpectateToken,
                    id: game.gameData.id,
                    token: joinToken,
                    data: { playerId: player.id, specAnon: true, noSpecCooldown: true },
                });
                results.push({ joinToken, game });
            }
        }
        return results;
    }

    async shutdown() {
        clearInterval(this.timer);
        this.timer = undefined;
        const exits = [];
        for (const worker of this.games.values()) {
            exits.push(worker.host.exited);
            this.retire(worker, "shutdown");
        }
        const timeout = Promise.withResolvers<void>();
        const timer = setTimeout(timeout.resolve, 3500);
        try {
            await Promise.race([Promise.all(exits), timeout.promise]);
        } finally {
            clearTimeout(timer);
        }
    }
}
