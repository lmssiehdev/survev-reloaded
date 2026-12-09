import { defineBuilding, pick } from "../layout.ts";

export const Outhouse01 = defineBuilding({
    zIdx: 1,
    map: { display: true, color: 0x7c4c38, scale: 1 },
    rooms: [
        { rect: [-3.75, -4.6, 3.75, 4.9], surface: "shack", zoom: false },
    ],
    zoom: { outMargin: null },
    zoomRegions: [
        { in: [-3.6, -1.7500000000000002, 3.6, 4.65], out: [-3.8, -2, 3.8, 4.8] },
    ],
    bounds: [[-5.5, -5.1, 5.5, 7.9]],
    walls: [],
    objs: [
        { type: "outhouse_wall_top", pos: [0, 4.46] },
        { type: "outhouse_wall_side", pos: [3.4, 1.73] },
        { type: "outhouse_wall_side", pos: [-3.4, 1.73] },
        { type: "outhouse_wall_bot", pos: [-2.65, -1.52] },
        { type: "outhouse_wall_bot", pos: [2.65, -1.52] },
        { type: pick({ toilet_01: 5, toilet_02: 1 }), pos: [0, 2], scale: 0.95 },
    ],
    art: {
        floor: [
            { sprite: "map-building-outhouse-floor.img", scale: 0.5 },
        ],
        ceiling: [
            { sprite: "map-building-outhouse-ceiling.img", scale: 0.5 },
        ],
    },
    ceiling: {
        destroy: { wallCount: 2, particleCount: 15, particle: "outhouseBreak", residue: "map-outhouse-res.img" },
    },
}, {
    outhouse_01: {},
    outhouse_01x: { ceilingImgs: [{ sprite: "map-snow-04.img", pos: [2.25, 0], scale: 0.5, rot: 0 }] },
});

export const Outhouse02 = defineBuilding({
    zIdx: 1,
    map: { display: true, color: 0x9e4116, scale: 1 },
    rooms: [
        { rect: [-3.75, -4.6, 3.75, 4.9], surface: "shack", zoom: false },
    ],
    zoom: { outMargin: null },
    zoomRegions: [
        { in: [-3.6, -1.7500000000000002, 3.6, 4.65], out: [-3.8, -2, 3.8, 4.8] },
    ],
    bounds: [[-5.5, -5.1, 5.5, 7.9]],
    walls: [],
    objs: [
        { type: "outhouse_wall_top", pos: [0, 4.46] },
        { type: "outhouse_wall_side", pos: [3.4, 1.73] },
        { type: "outhouse_wall_side", pos: [-3.4, 1.73] },
        { type: "outhouse_wall_bot", pos: [-2.65, -1.52] },
        { type: "outhouse_wall_bot", pos: [2.65, -1.52] },
        { type: "toilet_02b", pos: [0, 2], scale: 0.95 },
    ],
    art: {
        floor: [
            { sprite: "map-building-outhouse-floor.img", scale: 0.5 },
        ],
        ceiling: [
            { sprite: "map-building-outhouse-ceiling.img", scale: 0.5, tint: 0xd19698 },
        ],
    },
    ceiling: {
        destroy: { wallCount: 2, particleCount: 15, particle: "outhouseBreak", residue: "map-outhouse-res.img" },
    },
}, {
    outhouse_02: {},
});
