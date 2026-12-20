import { GameConfig, TeamMode } from "@survev/shared/gameConfig.ts";
import * as net from "@survev/shared/net/net.ts";
import type { GameWsDisconnectReason } from "@survev/shared/types/api.ts";
import { expect, test } from "bun:test";
import type { Client } from "../client.ts";
import { NoOpSocket } from "../socket.ts";
import { createGame, testOptions } from "./gameTestHelpers.ts";

class TestSocket extends NoOpSocket<Client> {
    reason?: GameWsDisconnectReason;
    override close(reason?: GameWsDisconnectReason) {
        this.reason = reason;
        super.close();
    }
}

function packet(type: net.MsgType, msg: net.Msg) {
    const stream = new net.MsgStream(new ArrayBuffer(512));
    stream.serializeMsg(type, msg);
    return stream.getBuffer().slice().buffer;
}

function join(token: string) {
    const msg = new net.JoinMsg();
    msg.protocol = GameConfig.protocolVersion;
    msg.joinToken = token;
    return packet(net.MsgType.Join, msg);
}

test("reject malformed packets and check the version before reading the join body", () => {
    const game = createGame(TeamMode.Solo, "test_normal", {
        ...testOptions,
        debug: { ...testOptions.debug, allowEditMsg: false },
        logger: { ...testOptions.logger, warn() {}, error() {} },
    });
    function receive(data: ArrayBuffer) {
        const socket = new TestSocket();
        game.clientBarn.handleMsg(data, socket);
        return socket.reason;
    }
    const old = packet(net.MsgType.Join, { serialize: s => s.writeUint32(GameConfig.protocolVersion + 1) });
    expect(receive(old)).toBe("invalid_protocol");
    expect(receive(new Uint8Array([net.MsgType.Input]).buffer)).toBe("invalid_packet");
    expect(receive(packet(net.MsgType.Input, new net.InputMsg()))).toBe("invalid_packet");
    expect(receive(join("unknown"))).toBe("invalid_token");
    expect(receive(new Uint8Array([net.MsgType.Edit]).buffer)).toBeUndefined();
    expect(receive(new Uint8Array([255]).buffer)).toBeUndefined();
});

test("player tokens are single-use, spectator tokens can be shared and input is acknowledged", () => {
    const game = createGame(TeamMode.Solo, "test_normal");
    game.addJoinTokens([{ joinToken: "play", userId: null, ip: "" }], true);
    const socket = new TestSocket();
    game.clientBarn.handleMsg(join("play"), socket);
    const player = socket.getUserData()!.player!;
    const duplicate = new TestSocket();
    game.clientBarn.handleMsg(join("play"), duplicate);
    expect(duplicate.reason).toBe("invalid_token");

    game.addSpectateToken("watch", { playerId: player.__id, specAnon: false, noSpecCooldown: false });
    for (let i = 0; i < 2; i++) {
        const viewer = new TestSocket();
        game.clientBarn.handleMsg(join("watch"), viewer);
        expect(viewer.getUserData()?.spectating).toBe(player);
        const input = new net.InputMsg();
        input.seq = 42;
        game.clientBarn.handleMsg(packet(net.MsgType.Input, input), viewer);
        expect(viewer.getUserData()?.ack).toBe(42);
    }
});

test("multiple matching identifiers count once toward the five-client limit", () => {
    const game = createGame(TeamMode.Solo, "test_normal", { ...testOptions, rateLimitsEnabled: true });
    for (let i = 0; i < 6; i++) {
        const joinToken = String(i);
        game.addJoinTokens([{ joinToken, userId: null, ip: "" }], true);
        const socket = new TestSocket();
        game.clientBarn.handleMsg(join(joinToken), socket);
        expect(socket.reason).toBe(i < 5 ? undefined : "rate_limited");
        expect(game.joinTokens.has(joinToken)).toBeFalse();
    }
    expect(game.clientBarn.clients).toHaveLength(5);
});
