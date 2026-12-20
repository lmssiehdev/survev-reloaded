import { fork } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { Worker } from "node:worker_threads";
import type { env } from "../env.ts";
import type { WorkerCommand, WorkerReport } from "./workerMessages.ts";

export interface WorkerHost {
    props: Record<string, unknown>;
    send(message: WorkerCommand): void;
    terminate(unresponsive: boolean): void;
    exited: Promise<{ code: number | null; signal?: NodeJS.Signals }>;
}

/** Both transports run the same game entry point. Only this module owns OS handles. */
export function workerFactory(mode: typeof env.GAME_WORKER_MODE) {
    const source = import.meta.filename.endsWith(".ts");
    const aot = !source && existsSync(join(import.meta.dir, "gameProcess.aot"));
    if (aot && mode === "thread") {
        throw new Error("GAME_WORKER_MODE=thread requires the JavaScript build. Rebuild without GAME_AOT.");
    }
    const entry = join(import.meta.dir, source ? "gameProcess.ts" : aot ? "gameProcess.aot" : "gameProcess.js");

    return (port: number, report: (msg: WorkerReport) => void, failed: (err: Error) => void): WorkerHost => {
        if (mode === "thread") {
            const worker = new Worker(entry, { workerData: { port } });
            worker.on("message", report);
            worker.on("error", failed);
            return {
                props: { port, threadId: worker.threadId },
                send: msg => worker.postMessage(msg),
                terminate: () => void worker.terminate(),
                exited: new Promise(resolve => worker.once("exit", code => resolve({ code }))),
            };
        }

        const child = fork(entry, [String(port)], {
            serialization: "advanced",
            execArgv: aot ? ["--aot-program-file"] : [],
        });
        child.on("message", report);
        child.on("error", failed);
        child.on("disconnect", () => failed(new Error("Game IPC disconnected")));
        return {
            props: { port, childPid: child.pid },
            send(msg) {
                if (child.connected) child.send(msg);
            },
            terminate(unresponsive) {
                child.kill(unresponsive ? "SIGQUIT" : "SIGTERM");
                const timer = setTimeout(() => child.kill("SIGKILL"), 5000).unref();
                child.once("exit", () => clearTimeout(timer));
            },
            exited: new Promise(resolve =>
                child.once("exit", (code, signal) => resolve({ code, signal: signal ?? undefined }))
            ),
        };
    };
}
