import {
    configure,
    dispose,
    getConsoleSink,
    getJsonLinesFormatter,
    getLogger as getLogTapeLogger,
    type Logger,
    type LogRecord,
    type Sink,
} from "@logtape/logtape";
import { AsyncLocalStorage } from "node:async_hooks";
import { inspect } from "node:util";

export { withContext } from "@logtape/logtape";

export type AppName = "api" | "game-server" | "game-proc" | "bot";

export type LoggingOptions = {
    level: "debug" | "info" | "warning" | "error";
    format: "pretty" | "json";
    /** added to every JSON record (console and Axiom), left out of pretty output */
    props: { app: AppName; env: string; git: string; region?: string };
    /** logs are also shipped to Axiom when set */
    axiom?: { token: string; dataset: string; baseUrl: string };
};

const toJsonLine = getJsonLinesFormatter({ properties: "flatten" });

/** LogTape's JSON formatter throws on bigints, so top-level ones become strings */
const jsonSafe = (props: Record<string, unknown>) =>
    Object.fromEntries(Object.entries(props).map(([k, v]) => [k, typeof v === "bigint" ? v.toString() : v]));

/** `12:34:56 INFO survev.api.http message { props }` */
function toPretty(r: LogRecord): string {
    const time = new Date(r.timestamp).toTimeString().slice(0, 8);
    const props = Object.keys(r.properties).length > 0
        ? ` ${inspect(r.properties, { colors: true, depth: 4, breakLength: Infinity })}`
        : "";
    return `${time} ${r.level.toUpperCase()} ${r.category.join(".")} ${r.message.join("")}${props}`;
}

/** Posts queued lines every 2 s. A failed request is printed to stderr and its lines are dropped; the queue holds at most 10k lines. */
function axiomSink(
    { token, dataset, baseUrl }: NonNullable<LoggingOptions["axiom"]>,
    format: (r: LogRecord) => string,
) {
    let lines: string[] = [];
    async function send() {
        if (lines.length === 0) return;
        const body = lines.join("");
        lines = [];
        try {
            const res = await fetch(`${baseUrl}/v1/datasets/${dataset}/ingest`, {
                method: "POST",
                headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/x-ndjson" },
                body,
                signal: AbortSignal.timeout(10_000),
            });
            if (!res.ok) console.error("axiom ingest failed", res.status, await res.text());
        } catch (err) {
            console.error("axiom ingest failed", err);
        }
    }
    const timer = setInterval(send, 2000).unref();
    const sink: Sink = (r) => {
        if (lines.length < 10_000) lines.push(format(r));
    };
    return Object.assign(sink, {
        [Symbol.asyncDispose]() {
            clearInterval(timer);
            return send();
        },
    });
}

export async function setupLogging({ level, format, props, axiom }: LoggingOptions): Promise<void> {
    const allProps = { ...props, pid: process.pid };
    const json = (r: LogRecord) => toJsonLine({ ...r, properties: { ...jsonSafe(r.properties), ...allProps } });
    const sinks: Record<string, Sink> = {
        // non-blocking so a slow stdout can't stall a game tick; json mode keeps every level on stdout
        console: getConsoleSink({
            nonBlocking: true,
            formatter: format === "json" ? json : toPretty,
            levelMap: format === "json"
                ? { trace: "log", debug: "log", info: "log", warning: "log", error: "log", fatal: "log" }
                : undefined,
        }),
    };
    if (axiom) sinks.axiom = axiomSink(axiom, json);

    await configure({
        reset: true,
        contextLocalStorage: new AsyncLocalStorage(),
        sinks,
        loggers: [
            { category: ["survev"], lowestLevel: level, sinks: Object.keys(sinks) },
            { category: ["logtape", "meta"], lowestLevel: "warning", sinks: Object.keys(sinks) },
        ],
    });
}

export const getLogger = (category: string[]): Logger => getLogTapeLogger(["survev", ...category]);

/** Flushes console and Axiom, giving up after 3 s so a hung request can't block exit. */
export async function flushLogs(): Promise<void> {
    await Promise.race([dispose(), new Promise((resolve) => setTimeout(resolve, 3000).unref())]);
}

const processLogger = getLogger(["process"]);
let exiting = false;

/** Logs a last event, flushes and exits; only the first call counts (a second signal, a crash while exiting). */
async function exit(code: number, logLast: () => void | Promise<void>) {
    if (exiting) return;
    exiting = true;
    try {
        await logLast();
    } finally {
        await flushLogs().finally(() => process.exit(code));
    }
}

/** Uncaught exceptions and unhandled rejections log `process.crash`, flush and exit 1. */
export function installCrashHandlers(): void {
    const crash = (kind: string) => (err: unknown) =>
        exit(1, () => processLogger.fatal("process.crash", { kind, err }));
    process.on("uncaughtException", crash("exception"));
    process.on("unhandledRejection", crash("rejection"));
}

/** Logs `process.start`; SIGINT/SIGTERM log `process.exit`, flush and exit 130/143. */
export function logProcessStart(props?: Record<string, unknown>, shutdown?: () => Promise<void>): void {
    processLogger.info("process.start", { ...props });
    for (const [signal, code] of [["SIGINT", 130], ["SIGTERM", 143]] as const) {
        process.on(signal, () =>
            exit(code, async () => {
                processLogger.info("process.exit", { signal });
                await shutdown?.();
            }));
    }
}

const mb = (bytes: number) => Math.round(bytes / 104857.6) / 10;

/** Logs `process.stats` (memory, uptime and whatever `extra` returns) every `intervalMs`. */
export function startProcessStats(extra: () => Record<string, unknown>, intervalMs = 60000): void {
    setInterval(() => {
        try {
            const { rss, heapUsed } = process.memoryUsage();
            const uptimeS = Math.round(process.uptime());
            processLogger.info("process.stats", { rssMb: mb(rss), heapUsedMb: mb(heapUsed), uptimeS, ...extra() });
        } catch (err) {
            processLogger.warning("process.stats_failed", { err });
        }
    }, intervalMs).unref();
}
