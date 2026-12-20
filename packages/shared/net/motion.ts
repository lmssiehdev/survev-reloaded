import { type BitStream, Constants } from "./net.ts";
import { objectHeaderBytes, ObjectType } from "./objectSerializeFns.ts";

// A regular partial starts with a type (<32), then a uint16 id. For common motion
// updates the top three bits select a delta and the remaining 13 bits hold the id.
const enum Motion {
    Move = 1,
    Aim = 2,
    MoveAim = 3,
    Loot = 4,
    Body = 5,
}

const enum MotionTag {
    Shift = 5,
    IdMask = 0x1f,
    MaxId = 0x1fff,
}

function tracks(type: ObjectType, id: number) {
    return id <= MotionTag.MaxId
        && (type === ObjectType.Player || type === ObjectType.Loot || type === ObjectType.DeadBody);
}

function readUint16LE(bytes: Uint8Array, i: number) {
    return bytes[i] | bytes[i + 1] << 8;
}

// Both peers use the exact quantized partial from ObjectSerializeFns. Never round a float twice.
interface Sample {
    x: number;
    y: number;
    aim: number;
}

const enum Offset {
    X = 0,
    Y = 2,
    Aim = 4,
}

function readAim(bytes: Uint8Array, start: number, type: ObjectType) {
    return type === ObjectType.Player ? readUint16LE(bytes, start + Offset.Aim) : 0;
}

function deltaSize(kind: Motion) {
    return kind === Motion.MoveAim ? 6 : 4;
}

function motionKind(type: ObjectType, turned: boolean, moved: boolean) {
    if (type === ObjectType.Loot) return Motion.Loot;
    if (type === ObjectType.DeadBody) return Motion.Body;
    if (!turned) return Motion.Move;
    return moved ? Motion.MoveAim : Motion.Aim;
}

/** One history per ordered connection. Full objects and deletions invalidate old ids.
 * The first partial is absolute, so entering a view never depends on earlier traffic. */
export class MotionHistory {
    private readonly samples = new Map<number, Sample>();

    isDelta(tag: number) {
        return tag > MotionTag.IdMask;
    }

    reset(deleted: number[], full: { __id: number }[]) {
        for (const id of deleted) this.samples.delete(id);
        for (const obj of full) this.samples.delete(obj.__id);
    }

    write(s: BitStream, obj: { __id: number; __type: ObjectType; partialStream?: BitStream }) {
        const { __id: id, __type: type } = obj;
        const src = obj.partialStream!;
        if (!tracks(type, id)) {
            s.writeBytes(src, 0, src.byteIndex);
            return;
        }

        const bytes = src.view.view;
        const x = readUint16LE(bytes, objectHeaderBytes + Offset.X);
        const y = readUint16LE(bytes, objectHeaderBytes + Offset.Y);
        const aim = readAim(bytes, objectHeaderBytes, type);
        const prev = this.samples.get(id);
        if (!prev) {
            s.writeBytes(src, 0, src.byteIndex);
            this.samples.set(id, { x, y, aim });
            return;
        }

        const dx = x - prev.x;
        const dy = y - prev.y;
        if (dx < -128 || dx > 127 || dy < -128 || dy > 127) {
            s.writeBytes(src, 0, src.byteIndex);
        } else {
            const kind = motionKind(type, prev.aim !== aim, dx !== 0 || dy !== 0);
            const out = s.view.view;
            let i = s.byteIndex;
            if (i + deltaSize(kind) > out.length) throw new RangeError("Motion buffer full");
            out[i++] = (kind << MotionTag.Shift) | (id >> 8);
            out[i++] = id;
            if (kind !== Motion.Aim) {
                out[i++] = dx;
                out[i++] = dy;
            }
            if (kind === Motion.MoveAim || kind === Motion.Aim) {
                out[i++] = aim;
                out[i++] = aim >> 8;
            }
            s.byteIndex = i;
        }
        // Commit only after the record fits.
        prev.x = x;
        prev.y = y;
        prev.aim = aim;
    }

    remember(s: BitStream, type: ObjectType, id: number) {
        if (!tracks(type, id)) return;
        const size = type === ObjectType.Player ? 6 : 4;
        if (s.bitsLeft < size * 8) throw new RangeError("Truncated motion sample");
        const bytes = s.view.view;
        const start = s.byteIndex;
        this.samples.set(id, {
            x: readUint16LE(bytes, start + Offset.X),
            y: readUint16LE(bytes, start + Offset.Y),
            aim: readAim(bytes, start, type),
        });
    }

    read(s: BitStream, tag: number) {
        const kind = tag >> MotionTag.Shift;
        // A compact record is byte-aligned. Check the entire record before changing history.
        const start = s.byteIndex;
        const end = start + deltaSize(kind) - 1;
        if (end * 8 > s.length) throw new RangeError("Truncated motion delta");
        const bytes = s.view.view;
        const id = ((tag & MotionTag.IdMask) << 8) | bytes[start];
        const prev = this.samples.get(id);
        if (!prev || kind > Motion.Body) throw new Error("Invalid motion delta");
        if (kind !== Motion.Aim) {
            // Sign-extend both one-byte offsets.
            prev.x += bytes[start + 1] << 24 >> 24;
            prev.y += bytes[start + 2] << 24 >> 24;
        }
        s.byteIndex = end;
        // Match readMapPos(16) and readUnitVec(8), keeping history in integer units.
        const pos = {
            x: prev.x / 65535 * Constants.MaxPosition,
            y: prev.y / 65535 * Constants.MaxPosition,
        };
        if (kind === Motion.Loot) return { __type: ObjectType.Loot, __id: id, pos };
        if (kind === Motion.Body) return { __type: ObjectType.DeadBody, __id: id, pos };
        if (kind !== Motion.Move) prev.aim = readUint16LE(bytes, end - 2);
        const dir = {
            x: (prev.aim & 255) / 255 * 2.0002 - 1.0001,
            y: (prev.aim >> 8) / 255 * 2.0002 - 1.0001,
        };
        return { __type: ObjectType.Player, __id: id, pos, dir };
    }
}
