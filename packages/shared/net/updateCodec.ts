import type { BitStream } from "./net.ts";
import { ObjectSerializeFns } from "./objectSerializeFns.ts";
import type { UpdateMsg } from "./updateMsg.ts";

// A compact header carries the partial count and omits empty local data and flags.
// Legacy packets always have flags and local data, with the count just before the partials.
const enum CompactHeader {
    ExtendedCount = 0x3f,
    LocalData = 0x40,
    Flags = 0x80,
}

export function writeHeader(s: BitStream, msg: UpdateMsg, flags: number, local: boolean) {
    if (msg.motion) {
        const count = msg.partObjects.length;
        let header = Math.min(count, CompactHeader.ExtendedCount);
        if (local) header |= CompactHeader.LocalData;
        if (flags) header |= CompactHeader.Flags;
        s.writeUint8(header);
        if (count >= CompactHeader.ExtendedCount) s.writeUint16(count);
    }
    if (!msg.motion || flags) s.writeUint16(flags);
}

export function readHeader(s: BitStream, msg: UpdateMsg) {
    if (!msg.motion) return { count: undefined, flags: s.readUint16(), local: true };
    const header = s.readUint8();
    const count = header & CompactHeader.ExtendedCount;
    return {
        count: count === CompactHeader.ExtendedCount ? s.readUint16() : count,
        flags: header & CompactHeader.Flags ? s.readUint16() : 0,
        local: !!(header & CompactHeader.LocalData),
    };
}

export function writePartials(s: BitStream, msg: UpdateMsg) {
    const { motion, partObjects } = msg;
    if (motion) {
        motion.reset(msg.delObjIds, msg.fullObjects);
        for (const obj of partObjects) motion.write(s, obj);
    } else {
        s.writeArray(partObjects, 16, (obj) => {
            const src = obj.partialStream!;
            s.writeBytes(src, 0, src.byteIndex);
        });
    }
}

export function readPartials(s: BitStream, msg: UpdateMsg, count: number | undefined) {
    const { motion, partObjects } = msg;
    motion?.reset(msg.delObjIds, msg.fullObjects);
    const length = count ?? s.readUint16();
    for (let i = 0; i < length; i++) {
        const tag = s.readUint8();
        if (motion && motion.isDelta(tag)) {
            partObjects.push(motion.read(s, tag));
            continue;
        }
        const data = {} as UpdateMsg["partObjects"][0];
        data.__type = tag;
        data.__id = s.readUint16();
        motion?.remember(s, data.__type, data.__id);
        ObjectSerializeFns[data.__type].deserializePart(s, data as any);
        s.readAlignToNextByte();
        partObjects.push(data);
    }
}
