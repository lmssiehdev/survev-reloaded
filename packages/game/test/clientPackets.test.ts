import { GameConfig, TeamMode } from "@survev/shared/gameConfig.ts";
import { MotionHistory } from "@survev/shared/net/motion.ts";
import * as net from "@survev/shared/net/net.ts";
import { ObjectType } from "@survev/shared/net/objectSerializeFns.ts";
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

function join(token: string, compact = false) {
    const msg = new net.JoinMsg();
    msg.protocol = GameConfig.protocolVersion;
    msg.joinToken = token;
    msg.compactUpdates = compact;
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

test("reused input decodes all flag combinations and clears optional fields", () => {
    const decoded = new net.InputMsg();
    for (let flags = 255; flags >= 0; flags--) {
        const input = new net.InputMsg();
        input.seq = flags;
        input.moveLeft = !!(flags & 1);
        input.moveRight = !!(flags & 2);
        input.moveUp = !!(flags & 4);
        input.moveDown = !!(flags & 8);
        input.shootStart = !!(flags & 16);
        input.shootHold = !!(flags & 32);
        input.portrait = !!(flags & 64);
        input.touchMoveActive = !!(flags & 128);
        if (input.touchMoveActive) {
            input.touchMoveDir = { x: 0, y: -1 };
            input.touchMoveLen = 42;
            input.inputs = [GameConfig.Input.Interact, GameConfig.Input.Cancel];
            input.useItem = "bandage";
        }
        const wire = packet(net.MsgType.Input, input);
        const stream = new net.BitStream(wire);
        stream.readUint8();
        decoded.deserialize(stream);
        expect(packet(net.MsgType.Input, decoded)).toEqual(wire);
        if (!input.touchMoveActive) {
            expect(decoded.touchMoveDir).toEqual({ x: 1, y: 0 });
            expect(decoded.touchMoveLen).toBe(255);
        }
    }
});

test("truncated input cannot partially update a joined player", () => {
    const game = createGame(TeamMode.Solo, "test_normal", {
        ...testOptions,
        logger: { ...testOptions.logger, error() {} },
    });
    const player = game.playerBarn.addTestPlayer({});
    const socket = player.client.socket;
    const input = new net.InputMsg();
    input.seq = 13;
    input.moveLeft = true;
    const data = packet(net.MsgType.Input, input);
    game.clientBarn.handleMsg(data.slice(0, -1), socket);
    expect(socket.closed()).toBeTrue();
    expect(player.client.ack).toBe(0);
    expect(player.moveLeft).toBeFalse();
});

test("gameplay exceptions are not treated as malformed packets", () => {
    const game = createGame(TeamMode.Solo, "test_normal");
    const player = game.playerBarn.addTestPlayer({});
    const socket = player.client.socket;
    player.handleInput = () => {
        throw new Error("gameplay failure");
    };
    const data = packet(net.MsgType.Input, new net.InputMsg());
    expect(() => game.clientBarn.handleMsg(data, socket)).toThrow("gameplay failure");
    expect(socket.closed()).toBeFalse();
});

test("legacy and compact clients share a game and keep their ack cadence", () => {
    const game = createGame(TeamMode.Solo, "test_normal");
    const clients = [false, true].map((compact) => {
        const joinToken = String(compact);
        game.addJoinTokens([{ joinToken, userId: null, ip: "" }], true);
        const socket = new TestSocket();
        game.clientBarn.handleMsg(join(joinToken, compact), socket);
        return socket.getUserData()!;
    });
    game.netSync();
    for (const client of clients) client.ack = 42;
    game.netSync();
    expect([...clients[0].msgStream.getBuffer()]).toEqual([net.MsgType.Update, 0, 0, 0, 0, 0, 42]);
    expect([...clients[1].msgStream.getBuffer()]).toEqual([net.MsgType.CompactUpdate, 0, 42]);
});

test("compact updates send cabin occupancy transitions, door changes and ceiling damage separately", () => {
    const game = createGame(TeamMode.Solo, "test_normal");
    const cabin = game.map.genBuilding("cabin_01", { x: 64, y: 64 }, 0, 0);
    const door = cabin.childObjects.find(o => o.__type === ObjectType.Obstacle && o.isDoor);
    const stove = cabin.childObjects.find(o => o.type === "stove_01");
    if (door?.__type !== ObjectType.Obstacle || stove?.__type !== ObjectType.Obstacle) {
        throw new Error("Missing cabin fixtures");
    }
    game.addJoinTokens([{ joinToken: "cabin", userId: null, ip: "" }], true);
    const socket = new TestSocket();
    game.clientBarn.handleMsg(join("cabin", true), socket);
    const client = socket.getUserData()!;
    const player = client.player!;
    player.pos.x = 64;
    player.pos.y = 84;
    game.grid.updateObject(player);
    game.netSync();
    const history = new MotionHistory();
    function sync(y: number) {
        player.pos.y = y;
        game.grid.updateObject(player);
        cabin.update(0.01);
        game.netSync();
        const packet = new net.MsgStream(client.msgStream.getBuffer());
        expect(packet.deserializeMsgType()).toBe(net.MsgType.CompactUpdate);
        const msg = new net.UpdateMsg(history);
        msg.deserialize(packet.stream);
        expect(msg.fullObjects.some(o => o.__id === cabin.__id)).toBeFalse();
        return {
            cabin: msg.partObjects.find(o => o.__id === cabin.__id),
            door: msg.fullObjects.find(o => o.__id === door!.__id),
        };
    }
    expect(sync(64).cabin).toMatchObject({ occupied: true });
    expect(sync(64).cabin).toBeUndefined();
    expect(sync(84).cabin).toMatchObject({ occupied: false });
    door.interact(player);
    expect(sync(84).door).toMatchObject({ isDoor: true });
    expect(sync(64).cabin).toMatchObject({ occupied: true });
    cabin.obstacleDestroyed(stove);
    expect(sync(64).cabin).toMatchObject({ occupied: false, ceilingDamaged: true });
    expect(sync(64).cabin).toBeUndefined();
});
