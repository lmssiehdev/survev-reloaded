import { GameHandle, GamePool } from "@survev/game/gamePool.ts";
import { type ProcessMsg, ProcessMsgType } from "@survev/game/ipcTypes.ts";
import { getLogger } from "@survev/logger/index.ts";
import { type ChildProcess, fork } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { Worker } from "node:worker_threads";
import { env } from "../env.ts";

const source = import.meta.filename.endsWith(".ts");
const useAot = !source && existsSync(join(import.meta.dir, "gameProcess.aot"));
const entry = join(import.meta.dir, source ? "gameProcess.ts" : useAot ? "gameProcess.aot" : "gameProcess.js");

/** Each reusable runner owns a listening port until its thread or process exits. */
export class GameWorker extends GameHandle {
    readonly host: Worker | ChildProcess;
    readonly exited: Promise<void>;
    stopping = false;

    constructor(readonly port: number, mode: typeof env.GAME_WORKER_MODE) {
        super();
        this.host = mode === "thread"
            ? new Worker(entry, { workerData: { port } })
            : fork(entry, [String(port)], {
                serialization: "advanced",
                execArgv: useAot ? ["--aot-program-file"] : [],
            });
        this.exited = new Promise(resolve => this.host.once("exit", () => resolve()));
    }

    send(msg: ProcessMsg) {
        if (this.stopping) return;
        if (this.host instanceof Worker) this.host.postMessage(msg);
        else if (this.host.connected) this.host.send(msg);
    }

    logProps() {
        return this.host instanceof Worker
            ? { threadId: this.host.threadId, port: this.port }
            : { childPid: this.host.pid, port: this.port };
    }
}

export class GameWorkerManager extends GamePool<GameWorker> {
    private readonly freePorts: number[] = [];
    private closing = false;

    constructor(
        private readonly mode = env.GAME_WORKER_MODE,
        ports: Pick<typeof env, "firstGamePort" | "maxGames"> = env,
    ) {
        super(getLogger(["game-server", "manager"]));
        if (useAot && mode === "thread") {
            throw new Error("GAME_WORKER_MODE=thread requires the JavaScript build. Rebuild without GAME_AOT.");
        }
        for (let i = 0; i < ports.maxGames; i++) this.freePorts.push(ports.firstGamePort + i);
        this.start();
    }

    protected spawn(): GameWorker | undefined {
        if (this.closing) return undefined;
        const port = this.freePorts.shift();
        if (port === undefined) return undefined;

        let worker: GameWorker;
        try {
            worker = new GameWorker(port, this.mode);
        } catch (err) {
            this.freePorts.push(port);
            this.logger.error("game.proc.spawn_failed", { port, err });
            return undefined;
        }

        const host = worker.host;
        const props = worker.logProps();
        host.on("message", (msg: ProcessMsg) => this.handleMsg(worker, msg));
        host.once("exit", (code: number | null, signal?: NodeJS.Signals) => {
            const details = { ...props, code, signal, gameId: worker.gameData.id || undefined };
            if (worker.stopping) this.logger.info("game.proc.exit", details);
            else this.logger.error("game.proc.died", details);
            this.remove(worker);
            this.freePorts.push(port);
        });
        host.on("error", (err: Error) => {
            this.logger.error("game.proc.error", { ...props, err });
            this.kill(worker, "unresponsive");
        });
        if (!(host instanceof Worker)) {
            host.on("disconnect", () => {
                if (!this.games.includes(worker)) return;
                this.logger.warn("game.proc.disconnected", props);
                this.kill(worker, "disconnected");
            });
        }
        this.logger.info("game.proc.spawn", props);
        return worker;
    }

    protected kill(worker: GameWorker, reason: "unresponsive" | "stale" | "disconnected") {
        if (!this.games.includes(worker)) return;
        this.remove(worker);
        worker.stopping = reason === "stale";
        const host = worker.host;
        if (host instanceof Worker) {
            void host.terminate();
        } else {
            host.kill(reason === "unresponsive" ? "SIGQUIT" : "SIGTERM");
            const timer = setTimeout(() => host.kill("SIGKILL"), 5000).unref();
            void worker.exited.then(() => clearTimeout(timer));
        }
    }

    async shutdown() {
        this.closing = true;
        this.stop();
        const workers = this.games.slice();
        for (const worker of workers) {
            this.remove(worker);
            worker.send({ type: ProcessMsgType.Shutdown });
            worker.stopping = true;
        }
        // Bound shutdown even when a worker is stuck inside a tick.
        const timeout = Promise.withResolvers<void>();
        const timer = setTimeout(timeout.resolve, 3500);
        try {
            await Promise.race([Promise.all(workers.map(w => w.exited)), timeout.promise]);
        } finally {
            clearTimeout(timer);
        }
    }
}
