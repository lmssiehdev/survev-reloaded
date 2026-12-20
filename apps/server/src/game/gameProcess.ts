import { loggingOptions, sharedEnv } from "@survev/config/env.ts";
import { HTTPRateLimit, WebSocketRateLimit } from "@survev/config/utils/rateLimit.ts";
import type { SaveGameBody } from "@survev/contracts";
import type { Client } from "@survev/game/client.ts";
import type { QuestProgress } from "@survev/game/game.ts";
import { GameRunner } from "@survev/game/gameRunner.ts";
import { ClientSocket } from "@survev/game/socket.ts";
import { flatStats } from "@survev/game/tickStats.ts";
import { flushLogs, getLogger, installCrashHandlers, setupLogging, startProcessStats } from "@survev/logger/index.ts";
import type { GameWsDisconnectReason } from "@survev/shared/types/api.ts";
import type { ServerWebSocket } from "bun";
import path from "node:path";
import { parentPort, threadId, workerData } from "node:worker_threads";
import { env } from "../env.ts";
import { apiPrivateRouter, checkIp } from "../utils/apiRouter.ts";
import { getIp } from "../utils/ip.ts";
import { serverGameOptions } from "../utils/serverGameOptions.ts";
import { LOST_GAME_DATA_DIR } from "../utils/types.ts";
import { UWS_BACKPRESSURE_LIMIT } from "../utils/websocket.ts";
import { type IdleSocketData, IdleSocketMonitor } from "./idleSockets.ts";
import { ProcessMsgType, type WorkerCommand, type WorkerReport } from "./workerMessages.ts";

const port: number = parentPort ? workerData.port : parseInt(process.argv[2]);

function send(msg: WorkerReport) {
    if (parentPort) parentPort.postMessage(msg);
    else if (process.connected) process.send!(msg);
}

// the child shares the parent's stdout, its records are told apart by app: "game-proc"
await setupLogging(loggingOptions("game-proc", sharedEnv.REGION));
installCrashHandlers();

const procLogger = getLogger(["game-proc"]).with({ port });

//
// Keep saveGame and sendQuestProgress separated from the game class
// This ensures that waiting for the network request doesn't prevent the game instance from being GC'd
//

async function saveGame(gameId: string, values: SaveGameBody["matchData"]) {
    const { error } = await apiPrivateRouter.save_game.post({ matchData: values });
    if (error) {
        procLogger.error("game.save_failed", { gameId, err: error });
        procLogger.error("game.save_fallback_local", { gameId });

        try {
            // Bun.write creates the directory if needed
            await Bun.write(path.resolve(LOST_GAME_DATA_DIR, `${gameId}.json`), JSON.stringify(values));
        } catch (err) {
            procLogger.error("game.save_local_failed", { gameId, err });
        }
    }
}

async function sendQuestProgress(userId: string, progress: QuestProgress) {
    const { data, error, status } = await apiPrivateRouter.quest_progress.post({ userId, progress });
    if (error) {
        procLogger.error("quest.progress_failed", { userId, status, err: error });
    } else if (!data.success) {
        procLogger.error("quest.progress_failed", { userId, status, res: data });
    }
}

const runner = new GameRunner({
    updateData(game) {
        send({ type: ProcessMsgType.UpdateData, ...game.getData() });
    },
    gameOptions: serverGameOptions,
    saveGame(game) {
        // don't save games that never started
        if (!game.started) return;
        const values = game.matchData().map(row => ({ ...row, region: env.REGION }));
        // only save the game if it has more than 2 players lol
        if (values.length < 2) return;
        saveGame(game.id, values);
    },
    sendQuestProgress,
    onGameStopped(game) {
        // make sure game is properly free'd (dev only, Bun.gc(true) is a blocking full collection)
        if (process.env.NODE_ENV === "production") return;
        const gameRef = new WeakRef(game);
        // defer so the current stack no longer holds the game
        setImmediate(() => {
            Bun.gc(true);
            if (gameRef.deref()) {
                procLogger.warn("game.possible_leak");
            }
        });
    },
});
async function shutdown() {
    procLogger.info("game.proc.parent_disconnected", { gameId: runner.game?.id });
    runner.abort("server_restart");
    await flushLogs();
    process.exit();
}
if (!parentPort) process.on("disconnect", shutdown);

// installCrashHandlers logs the crash and exits, this only tells the players
process.on("uncaughtException", () => {
    runner.abort("server_crashed");
});

// RSS is shared by all threads. Include the port and thread ID to identify each match.
startProcessStats(() => {
    const game = runner.game;
    if (!game) return { port, threadId, gameId: undefined, alivePlayers: 0 };
    const stats = {
        port,
        threadId,
        gameId: game.id,
        alivePlayers: game.playerBarn.livingPlayers.length,
        ...flatStats("tick", game.tickWindow),
        ...flatStats("netSync", game.netSyncWindow),
    };
    game.tickWindow.reset();
    game.netSyncWindow.reset();
    return stats;
}, sharedEnv.PROCESS_STATS_MS);

let lastMsgTime = Date.now();
function onMessage(msg: WorkerCommand) {
    lastMsgTime = Date.now();
    switch (msg.type) {
        case ProcessMsgType.Create:
            runner.create(msg.id, msg.config);
            break;
        case ProcessMsgType.AddJoinToken:
            if (runner.game?.id === msg.id) runner.game.addJoinTokens(msg.tokens, msg.autoFill);
            break;
        case ProcessMsgType.AddSpectateToken:
            if (runner.game?.id === msg.id) runner.game.addSpectateToken(msg.token, msg.data);
            break;
        case ProcessMsgType.Shutdown:
            void shutdown();
            break;
    }
}

// A live snapshot doubles as the heartbeat and refreshes the match clock.
setInterval(async () => {
    if (Date.now() - lastMsgTime > 10000) {
        procLogger.warn("game.proc.parent_silent", { gameId: runner.game?.id });
        await flushLogs();
        process.exit();
    }
    if (runner.game) runner.game.updateData();
    else send({ type: ProcessMsgType.KeepAlive });
}, 5000);

interface GameSocketData extends IdleSocketData {
    gameId: string;
    ip: string;
    rateLimit: Record<symbol, number>;
    disconnectReason?: GameWsDisconnectReason;
    clientSocket?: BunSocket;
}

class BunSocket extends ClientSocket<Client> {
    private _socket: ServerWebSocket<GameSocketData>;
    private _ip: string;

    _closed = false;
    constructor(socket: ServerWebSocket<GameSocketData>, ip: string) {
        super();
        this._socket = socket;
        this._ip = ip;
    }

    ip(): string {
        return this._ip;
    }

    closed(): boolean {
        return this._closed;
    }

    send(data: Uint8Array<ArrayBuffer>): void {
        if (this._closed) return;
        // A dropped update invalidates later deltas. Backpressure (-1) still queues the frame.
        if (this._socket.sendBinary(data) === 0) this.close("host_closed");
    }

    close(reason?: GameWsDisconnectReason): void {
        if (this._closed) return;
        this._closed = true;
        if (reason) {
            this._socket.close(3000, reason);
        } else {
            this._socket.close();
        }
    }
}

// uWS-like idle timeout for game sockets, see IdleSocketMonitor.
// uWS pings ~8s before closing an idle socket
const idleSockets = new IdleSocketMonitor<GameSocketData>(30_000, 22_000).start(1000);

const gameHTTPRateLimit = new HTTPRateLimit(5, 1000);
const gameWsRateLimit = new WebSocketRateLimit(500, 1000, 5);

const textEncoder = new TextEncoder();

const app = Bun.serve({
    hostname: env.GAME_HOST,
    port,
    tls: env.ssl,

    routes: {
        "/play": async (req, httpServer) => {
            const game = runner.game;
            if (!game) {
                procLogger.info("ws.upgrade_rejected", { reason: "no_game" });
                return new Response();
            }

            const ip = getIp(req, httpServer, env.PROXY_IP_HEADER);

            if (!ip) {
                game.logger.warn("ws.invalid_ip");
                return new Response();
            }

            if (gameHTTPRateLimit.isRateLimited(ip) || gameWsRateLimit.isIpRateLimited(ip)) {
                game.logger.info("ws.upgrade_rejected", { reason: "rate_limited" });
                return new Response("429 Too Many Requests", { status: 429 });
            }

            gameWsRateLimit.ipConnected(ip);

            let disconnectReason: GameWsDisconnectReason | undefined = undefined;

            const ipData = await checkIp(ip);
            if (runner.game !== game) {
                gameWsRateLimit.ipDisconnected(ip);
                return new Response("Game ended", { status: 410 });
            }

            if (ipData?.banned) {
                disconnectReason = "ip_banned";
            } else if (ipData?.behindProxy) {
                disconnectReason = "behind_proxy";
            }

            const upgraded = httpServer.upgrade(req, {
                data: {
                    gameId: game.id,
                    rateLimit: {},
                    ip,
                    disconnectReason,
                    clientSocket: undefined,
                    ...IdleSocketMonitor.initialData(),
                },
            });
            if (!upgraded) {
                // request aborted or not a websocket request, close() won't be called
                gameWsRateLimit.ipDisconnected(ip);
                return new Response("426 Upgrade Required", { status: 426 });
            }
            return undefined;
        },
    },

    fetch() {
        return new Response("404 Not Found", { status: 404 });
    },

    websocket: {
        data: {} as GameSocketData,
        backpressureLimit: UWS_BACKPRESSURE_LIMIT,
        idleTimeout: 30,
        maxPayloadLength: 1024,

        open(socket) {
            // Bun defaults to node Buffers, ClientBarn.handleMsg only accepts ArrayBuffers
            socket.binaryType = "arraybuffer";

            const data = socket.data;

            if (data.disconnectReason) {
                socket.close(3000, data.disconnectReason);
                return;
            }

            data.clientSocket = new BunSocket(socket, data.ip);
            idleSockets.add(socket);
        },

        ping(socket) {
            idleSockets.received(socket);
        },

        pong(socket) {
            idleSockets.received(socket);
        },

        message(socket, message) {
            idleSockets.received(socket);
            const data = socket.data;
            if (!data.clientSocket || data.gameId !== runner.game?.id) {
                socket.terminate();
                return;
            }
            if (gameWsRateLimit.isRateLimited(data.rateLimit)) {
                (runner.game?.logger ?? procLogger).info("ws.message_rate_limited");
                socket.close(3000, "rate_limited");
                return;
            }
            // uWS delivered text frames as ArrayBuffers too
            const buff = typeof message === "string" ? textEncoder.encode(message).buffer : message;
            // binaryType is "arraybuffer" (see open), bun's types just don't know it
            if (!(buff instanceof ArrayBuffer)) return;
            runner.socketMessage(data.clientSocket, buff);
        },

        close(socket) {
            idleSockets.delete(socket);
            const data = socket.data;
            gameWsRateLimit.ipDisconnected(data.ip);
            if (data.clientSocket) {
                data.clientSocket._closed = true;
                runner.socketClosed(data.clientSocket);
            }
        },
    },
});

procLogger.info("game.proc.listening", { host: app.hostname });

// Both channels queue messages while logging and the listening socket initialize.
if (parentPort) parentPort.on("message", onMessage);
else process.on("message", onMessage);
