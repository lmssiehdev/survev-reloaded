import type { Input } from "../gameConfig.ts";
import { v2 } from "../utils/v2.ts";
import { type AbstractMsg, type BitStream, Constants } from "./net.ts";

export class InputMsg implements AbstractMsg {
    seq = 0;
    moveLeft = false;
    moveRight = false;
    moveUp = false;
    moveDown = false;
    shootStart = false;
    shootHold = false;
    portrait = false;
    touchMoveActive = false;
    touchMoveDir = v2.create(1, 0);
    touchMoveLen = 255;
    toMouseDir = v2.create(1, 0);
    toMouseLen = 0;
    inputs: Input[] = [];
    useItem = "";

    addInput(input: Input) {
        if (this.inputs.length < 7 && !this.inputs.includes(input)) {
            this.inputs.push(input);
        }
    }

    serialize(s: BitStream) {
        s.writeUint8(this.seq);
        s.writeBoolean(this.moveLeft);
        s.writeBoolean(this.moveRight);
        s.writeBoolean(this.moveUp);
        s.writeBoolean(this.moveDown);

        s.writeBoolean(this.shootStart);
        s.writeBoolean(this.shootHold);

        s.writeBoolean(this.portrait);
        s.writeBoolean(this.touchMoveActive);
        if (this.touchMoveActive) {
            s.writeUnitVec(this.touchMoveDir, 8);
            s.writeUint8(this.touchMoveLen);
        }
        s.writeUnitVec(this.toMouseDir, 10);
        s.writeFloat(this.toMouseLen, 0, Constants.MouseMaxDist, 8);

        s.writeArray(this.inputs, 4, (i) => {
            s.writeUint8(i);
        });

        s.writeGameType(this.useItem);
    }

    deserialize(s: BitStream) {
        this.seq = s.readUint8();
        // The eight booleans after seq occupy one byte, least significant bit first.
        const flags = s.readUint8();
        this.moveLeft = !!(flags & 1);
        this.moveRight = !!(flags & 2);
        this.moveUp = !!(flags & 4);
        this.moveDown = !!(flags & 8);
        this.shootStart = !!(flags & 16);
        this.shootHold = !!(flags & 32);
        this.portrait = !!(flags & 64);
        this.touchMoveActive = !!(flags & 128);
        if (this.touchMoveActive) {
            s.readUnitVec(8, this.touchMoveDir);
            this.touchMoveLen = s.readUint8();
        } else {
            this.touchMoveDir.x = 1;
            this.touchMoveDir.y = 0;
            this.touchMoveLen = 255;
        }
        s.readUnitVec(10, this.toMouseDir);
        this.toMouseLen = s.readFloat(0, Constants.MouseMaxDist, 8);

        this.inputs.length = s.readBits(4);
        for (let i = 0; i < this.inputs.length; i++) this.inputs[i] = s.readUint8();
        this.useItem = s.readGameType();
    }
}
