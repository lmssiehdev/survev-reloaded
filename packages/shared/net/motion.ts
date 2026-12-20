import { type BitStream, Constants } from "./net.ts";
import { ObjectType } from "./objectSerializeFns.ts";

// A regular partial starts with a type (<32), then a uint16 id. For common motion
// updates the top three bits select a delta and the remaining 13 bits hold the id.
const enum Motion {
    Move = 1,
    Aim = 2,
    MoveAim = 3,
    Loot = 4,
    Body = 5,
}

interface Sample {
    x: number;
    y: number;
    aim: number;
}

function tracks(type: ObjectType) {
    return type === ObjectType.Player || type === ObjectType.Loot || type === ObjectType.DeadBody;
}

/** One history per ordered connection. Full objects and deletions invalidate old ids.
 * The first partial is absolute, so entering a view never depends on earlier traffic. */
export class MotionHistory {
    private readonly samples = new Map<number, Sample>();

    reset(deleted: number[], full: { __id: number }[]) {
        for (const id of deleted) this.samples.delete(id);
        for (const obj of full) this.samples.delete(obj.__id);
    }

    write(s: BitStream, obj: { __id: number; __type: ObjectType; partialStream?: BitStream }) {
        const { __id: id, __type: type } = obj;
        const src = obj.partialStream!;
        if (id < 8192 && tracks(type)) {
            // Use the serialized values, so rounding can never accumulate over time.
            const bytes = src.view.view;
            const x = bytes[3] | bytes[4] << 8;
            const y = bytes[5] | bytes[6] << 8;
            const aim = type === ObjectType.Player ? bytes[7] | bytes[8] << 8 : 0;
            const prev = this.samples.get(id);
            if (prev) {
                const dx = x - prev.x;
                const dy = y - prev.y;
                const turned = prev.aim !== aim;
                prev.x = x;
                prev.y = y;
                prev.aim = aim;
                if (dx >= -128 && dx <= 127 && dy >= -128 && dy <= 127) {
                    let kind: Motion;
                    if (type === ObjectType.Loot) kind = Motion.Loot;
                    else if (type === ObjectType.DeadBody) kind = Motion.Body;
                    else if (!turned) kind = Motion.Move;
                    else kind = dx || dy ? Motion.MoveAim : Motion.Aim;

                    const out = s.view.view;
                    let i = s.byteIndex;
                    if (i + (kind === Motion.MoveAim ? 6 : 4) > out.length) throw new RangeError("Motion buffer full");
                    out[i++] = (kind << 5) | (id >> 8);
                    out[i++] = id;
                    if (kind !== Motion.Aim) {
                        out[i++] = dx;
                        out[i++] = dy;
                    }
                    if (kind === Motion.MoveAim || kind === Motion.Aim) {
                        out[i++] = bytes[7];
                        out[i++] = bytes[8];
                    }
                    s.byteIndex = i;
                    return;
                }
            } else {
                this.samples.set(id, { x, y, aim });
            }
        }
        s.writeBytes(src, 0, src.byteIndex);
    }

    remember(s: BitStream, type: ObjectType, id: number) {
        if (id >= 8192 || !tracks(type)) return;
        const bytes = s.view.view;
        const i = s.byteIndex;
        const x = bytes[i] | bytes[i + 1] << 8;
        const y = bytes[i + 2] | bytes[i + 3] << 8;
        const aim = type === ObjectType.Player ? bytes[i + 4] | bytes[i + 5] << 8 : 0;
        this.samples.set(id, { x, y, aim });
    }

    read(s: BitStream, tag: number) {
        const kind = tag >> 5;
        // A compact record is byte-aligned. Check the entire record before changing history.
        const start = s.byteIndex;
        const end = start + (kind === Motion.MoveAim ? 5 : 3);
        if (end * 8 > s.length) throw new RangeError("Truncated motion delta");
        const bytes = s.view.view;
        const id = ((tag & 31) << 8) | bytes[start];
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
        if (kind !== Motion.Move) prev.aim = bytes[end - 2] | bytes[end - 1] << 8;
        const dir = {
            x: (prev.aim & 255) / 255 * 2.0002 - 1.0001,
            y: (prev.aim >> 8) / 255 * 2.0002 - 1.0001,
        };
        return { __type: ObjectType.Player, __id: id, pos, dir };
    }
}
