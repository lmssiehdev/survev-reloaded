import { TeamMode } from "@survev/shared/gameConfig.ts";
import { MsgStream, MsgType, UpdateMsg } from "@survev/shared/net/net.ts";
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
