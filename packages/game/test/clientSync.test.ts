import { TeamMode } from "@survev/shared/gameConfig.ts";
import { MsgStream, MsgType, UpdateMsg } from "@survev/shared/net/net.ts";
import { ObjectType } from "@survev/shared/net/objectSerializeFns.ts";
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
