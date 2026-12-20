import { expect, test } from "bun:test";
import { MotionHistory } from "../net/motion.ts";
import { BitStream, UpdateMsg } from "../net/net.ts";
import { ObjectType } from "../net/objectSerializeFns.ts";

function partial(id: number, x: number, y: number, aim: number, type = ObjectType.Player) {
    const s = new BitStream(new ArrayBuffer(9));
    s.writeUint8(type);
    s.writeUint16(id);
    s.writeUint16(x);
    s.writeUint16(y);
    if (type === ObjectType.Player) s.writeUint16(aim);
    return { __type: type, __id: id, partialStream: s };
}

function connection() {
    const sender = new MotionHistory();
    const receiver = new MotionHistory();
    const s = new BitStream(new ArrayBuffer(8192));
    return (objects: UpdateMsg["partObjects"], deleted: number[] = []) => {
        function roundTrip(compact: boolean) {
            const msg = new UpdateMsg(compact ? sender : undefined);
            msg.activePlayerData = {} as UpdateMsg["activePlayerData"];
            msg.partObjects = objects;
            msg.delObjIds = deleted;
            msg.ack = 177;
            s.index = 0;
            msg.serialize(s);
            const bytes = s.byteIndex;
            s.index = 0;
            const result = new UpdateMsg(compact ? receiver : undefined);
            result.deserialize(s);
            expect(s.byteIndex).toBe(bytes);
            expect(result.ack).toBe(177);
            return { bytes, objects: result.partObjects };
        }
        const original = roundTrip(false);
        const packed = roundTrip(true);
        expect(packed.objects).toEqual(original.objects);
        return packed.bytes;
    };
}

test("motion updates preserve the exact decoded position and direction, including jumps", () => {
    const send = connection();
    const empty = send([]);
    expect(empty).toBe(2);
    const step = (x: number, y: number, aim: number) => send([partial(8191, x, y, aim)]) - empty;
    expect(step(300, 300, 0x7fff)).toBe(9);
    expect(step(172, 427, 0x7fff)).toBe(4);
    expect(step(172, 427, 0xff80)).toBe(4);
    expect(step(299, 299, 0x8000)).toBe(6);
    expect(step(427, 299, 0x8000)).toBe(9);
    expect(step(427, 170, 0x8000)).toBe(9);
    expect(step(428, 171, 0x8000)).toBe(4);
    send([], [8191]);
    expect(step(429, 172, 0x8000)).toBe(9);
});

test("connections keep independent baselines and long ids stay absolute", () => {
    const a = connection();
    const b = connection();
    const objects = [partial(1, 0, 0, 0), partial(8192, 1, 2, 3), partial(65535, 2, 3, 4)];
    expect(a(objects)).toBe(29);
    expect(a(objects)).toBe(24);
    expect(b(objects)).toBe(29);
});

test("extended counts, loot, and bodies round trip across the compact count boundary", () => {
    const send = connection();
    for (const n of [62, 63, 64, 256]) {
        const batch = (x: number) =>
            Array.from(
                { length: n },
                (_, i) => partial(i + 1, x, 500 - i, 0, i % 2 ? ObjectType.Loot : ObjectType.DeadBody),
            );
        send(batch(300));
        expect(send(batch(301))).toBe(2 + (n >= 63 ? 2 : 0) + 4 * n);
    }
});

test("a full object invalidates the previous partial and missing baselines fail explicitly", () => {
    const history = new MotionHistory();
    const s = new BitStream(new ArrayBuffer(32));
    const obj = partial(42, 500, 300, 123);
    history.write(s, obj);
    history.reset([], [obj]);
    s.index = 0;
    history.write(s, obj);
    expect(s.byteIndex).toBe(9);
    s.index = 0;
    history.write(s, obj);
    s.index = 0;
    expect(() => new MotionHistory().read(s, s.readUint8())).toThrow("Invalid motion delta");
});

test("a truncated movement and aim record cannot advance history", () => {
    const sender = new MotionHistory();
    const receiver = new MotionHistory();
    const s = new BitStream(new ArrayBuffer(16));
    sender.write(s, partial(17, 200, 300, 123));
    s.byteIndex = 3;
    receiver.remember(s, ObjectType.Player, 17);
    s.index = 0;
    sender.write(s, partial(17, 150, 360, 456));
    expect(s.byteIndex).toBe(6);
    for (let n = 1; n < 6; n++) {
        const short = new BitStream(s.view.view.slice(0, n).buffer);
        expect(() => receiver.read(short, short.readUint8())).toThrow();
    }
    s.index = 0;
    const result = receiver.read(s, s.readUint8());
    expect(result.pos).toEqual({ x: 150 / 65535 * 1024, y: 360 / 65535 * 1024 });
});

test("failed motion writes leave the previous baseline available for a retry", () => {
    const history = new MotionHistory();
    const out = new BitStream(new ArrayBuffer(16));
    history.write(out, partial(7, 100, 200, 1));
    const next = partial(7, 105, 190, 2);
    expect(() => history.write(new BitStream(new ArrayBuffer(5)), next)).toThrow();
    out.index = 0;
    history.write(out, next);
    expect(out.view.view.slice(0, out.byteIndex)).toEqual(new Uint8Array([0x60, 7, 5, 246, 2, 0]));
});

test("a truncated absolute position cannot replace a valid baseline", () => {
    const history = new MotionHistory();
    const first = partial(42, 100, 200, 3).partialStream;
    first.byteIndex = 3;
    history.remember(first, ObjectType.Player, 42);
    const short = new BitStream(new ArrayBuffer(5));
    expect(() => history.remember(short, ObjectType.Player, 42)).toThrow("Truncated motion sample");
    const delta = new BitStream(new Uint8Array([0x20, 42, 1, 2]).buffer);
    const result = history.read(delta, delta.readUint8());
    const absolute = partial(42, 101, 202, 3).partialStream;
    absolute.byteIndex = 3;
    expect(result.pos).toEqual(absolute.readMapPos());
});
