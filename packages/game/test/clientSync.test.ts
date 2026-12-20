import { TeamMode } from "@survev/shared/gameConfig.ts";
import { BitStream, encodePlayerStat, MsgStream, MsgType, UpdateMsg } from "@survev/shared/net/net.ts";
import { ObjectType } from "@survev/shared/net/objectSerializeFns.ts";
import { v2 } from "@survev/shared/utils/v2.ts";
import { expect, test } from "bun:test";
import { createGame } from "./gameTestHelpers.ts";

test("client updates clear previous events and dirty flags without clearing shared player lists", () => {
    const game = createGame(TeamMode.Duo, "test_normal");
    const barn = game.playerBarn;
    const group = barn.addGroup(false);
    const player = barn.addTestPlayer({ group });
    const teammate = barn.addTestPlayer({ group });
    game.netSync();

    const rock = game.map.genObstacle("stone_01", player.pos, 0, 0, 1);
    player.setPartDirty();
    player.health = 75;
    game.gas.dirty = true;
    game.gas.timeDirty = true;
    barn.killLeaderDirty = true;
    barn.playerStatusTicker = 1;
    barn.addEmote("emote_gg", player.__id);
    game.netSync();

    for (const p of [player, teammate]) {
        const stream = new MsgStream(p.client.msgStream.getBuffer());
        expect(stream.deserializeMsgType()).toBe(MsgType.Update);
        const msg = new UpdateMsg();
        msg.deserialize(stream.stream, { m_getTypeById: () => ObjectType.Invalid });
        expect(msg.fullObjects.map(o => o.__id)).toContain(rock.__id);
        expect(msg.partObjects.map(o => o.__id)).toContain(player.__id);
        expect(msg.emotes.map(e => e.type)).toEqual(["emote_gg"]);
        expect(msg.gasDirty && msg.gasTDirty && msg.killLeaderDirty).toBeTrue();
        expect(msg.groupStatus).toHaveLength(2);
        expect(msg.playerStatus).toHaveLength(2);
        expect(msg.activePlayerData.healthDirty).toBe(p === player);
    }

    player.client.ack = 0xab;
    game.netSync();
    // Two flag bytes, a zero partial-object count, seven clean flags plus padding, then ack.
    expect([...player.client.msgStream.getBuffer()]).toEqual([MsgType.Update, 0, 0, 0, 0, 0, 0xab]);
    player.client.ack = 0xcd;
    game.netSync();
    expect([...player.client.msgStream.getBuffer()]).toEqual([MsgType.Update, 0, 0, 0, 0, 0, 0xcd]);
    expect(barn.players).toHaveLength(2);
});

test("switching spectator targets drops the old view without changing other clients", () => {
    const game = createGame(TeamMode.Solo, "test_normal");
    const a = game.playerBarn.addTestPlayer({ pos: v2.create(30, 30) });
    const b = game.playerBarn.addTestPlayer({ pos: v2.create(130, 130) });
    const view = a.client.visibility;
    game.netSync();
    expect(view.sees(a.__id)).toBeTrue();
    expect(view.sees(b.__id)).toBeFalse();

    a.client.spectating = b;
    game.netSync();
    expect(view.sees(a.__id)).toBeFalse();
    expect(view.sees(b.__id)).toBeTrue();

    a.client.spectating = undefined;
    game.netSync();
    expect(view.sees(a.__id)).toBeTrue();
    expect(view.sees(b.__id)).toBeFalse();
    expect(b.client.visibility.sees(b.__id)).toBeTrue();
    expect(b.client.visibility.sees(a.__id)).toBeFalse();
});

test("repeated portrait inputs do not restart the camera rotation delay", () => {
    const game = createGame(TeamMode.Solo, "test_normal");
    const player = game.playerBarn.addTestPlayer({});
    const view = player.client.visibility;
    const { min, max } = view.bounds;
    view.setPortrait(true);
    view.update(0.25, player.zoom);
    game.netSync();
    expect(max.x - min.x).toBeGreaterThan(max.y - min.y);
    view.setPortrait(true);
    view.update(0.25, player.zoom);
    game.netSync();
    expect(max.x - min.x).toBeLessThan(max.y - min.y);
});

function readUpdate(stream: MsgStream) {
    const packet = new MsgStream(stream.getBuffer());
    expect(packet.deserializeMsgType()).toBe(MsgType.Update);
    const msg = new UpdateMsg();
    msg.deserialize(packet.stream, { m_getTypeById: () => ObjectType.Invalid });
    return msg;
}

test("regeneration sends only changes visible at each recipient's precision", () => {
    const game = createGame(TeamMode.Duo, "test_normal");
    const group = game.playerBarn.addGroup(false);
    const player = game.playerBarn.addTestPlayer({ group });
    const teammate = game.playerBarn.addTestPlayer({ group });
    game.netSync();

    // Apply each delta as the client would, starting with full health and zero boost.
    let health = 100;
    let boost = 0;
    let teamHealth = 100;
    for (let i = 0; i <= 240; i++) {
        player.health = 39 + i / 100;
        player.boost = 60 - i / 100;
        game.netSync();
        const own = readUpdate(player.client.msgStream);
        const other = readUpdate(teammate.client.msgStream);
        const data = own.activePlayerData;
        const expectedHealth = Math.round(player.health / 100 * 255) / 255 * 100;
        const expectedBoost = Math.round(player.boost / 100 * 255) / 255 * 100;
        const expectedTeam = Math.round(player.health / 100 * 127) / 127 * 100;
        expect(data.healthDirty).toBe(health !== expectedHealth);
        expect(data.boostDirty).toBe(boost !== expectedBoost);
        expect(other.groupStatusDirty).toBe(teamHealth !== expectedTeam);
        expect(own.groupStatusDirty).toBe(other.groupStatusDirty);
        if (data.healthDirty) health = data.health;
        if (data.boostDirty) boost = data.boost;
        if (other.groupStatusDirty) teamHealth = other.groupStatus[0].health;
        expect(health).toBe(expectedHealth);
        expect(boost).toBe(expectedBoost);
        expect(teamHealth).toBe(expectedTeam);
    }
});

test("squad status still reaches observers on target changes and disconnects", () => {
    const game = createGame(TeamMode.Duo, "test_normal");
    const group = game.playerBarn.addGroup(false);
    const target = game.playerBarn.addTestPlayer({ group });
    const teammate = game.playerBarn.addTestPlayer({ group });
    const observer = game.playerBarn.addTestPlayer({});
    teammate.health = 55;
    teammate.timeAlive = 60;
    game.netSync();
    observer.client.spectating = target;
    game.netSync();
    const first = readUpdate(observer.client.msgStream);
    expect(first.groupStatus[1].health).toBeCloseTo(55, 0);
    expect(first.groupStatus[1].disconnected).toBeFalse();
    expect(readUpdate(target.client.msgStream).groupStatusDirty).toBeFalse();

    game.clientBarn.handleSocketClose(teammate.client.socket);
    game.netSync();
    for (const p of [target, observer]) {
        expect(readUpdate(p.client.msgStream).groupStatus[1].disconnected).toBeTrue();
    }
    game.netSync();
    expect(readUpdate(observer.client.msgStream).groupStatusDirty).toBeFalse();
});

test("player stat encoding matches the float writer at rounding boundaries", () => {
    const stream = new BitStream(new ArrayBuffer(2));
    for (const bits of [7, 8] as const) {
        const max = (1 << bits) - 1;
        for (let i = 0; i < max; i++) {
            const boundary = (i + 0.5) / max * 100;
            for (const value of [boundary - 1e-10, boundary, boundary + 1e-10]) {
                stream.index = 0;
                stream.writeFloat(value, 0, 100, bits);
                stream.index = 0;
                expect(encodePlayerStat(value, bits)).toBe(stream.readBits(bits));
            }
        }
    }
});
