import { defineBuilding, pick } from "../layout.ts";

export const Shack02 = defineBuilding({
    zIdx: 1,
    map: { display: true, color: 0x3d432e, scale: 1 },
    rooms: [
        { rect: [-5, -3, 5, 5], surface: "shack" },
        { rect: [-2, -5, 2, -3], surface: "asphalt", zoom: false },
    ],
    zoom: { inset: 0.25, outMargin: null },
    walls: [
        { family: "barn_wall_int", from: [-4, -2.5], to: [4, -2.5], gaps: [[-2, 2]] },
        { family: "barn_wall_int", from: [-4.5, -3], to: [-4.5, 5] },
        { family: "barn_wall_int", from: [4.5, -3], to: [4.5, 5] },
        { family: "barn_wall_int", from: [-4, 4.5], to: [4, 4.5] },
    ],
    objs: [
        { type: "barrel_01", pos: [4, -4.5], scale: 0.8 },
        { type: pick({ loot_tier_1: 1 }), pos: [0, 1] },
    ],
    art: {
        floor: [{ sprite: "map-building-shack-floor-02.img", scale: 0.5 }],
        ceiling: [{ sprite: "map-building-shack-ceiling-02.img", scale: 0.667 }],
    },
    ceiling: {
        vision: { width: 4 },
        destroy: {
            wallCount: 2,
            particle: "shackBreak",
            particleCount: 25,
            residue: "map-shack-res-02.img",
        },
    },
}, {
    shack_02: {},
    shack_02x: {
        ceilingImgs: [{ sprite: "map-snow-05.img", pos: [-2, 1], scale: 0.667, rot: 0 }],
    },
});

// The club complex's shack; walls are its own odd-sized pieces (shack_wall_*).
export const Shack01 = defineBuilding({
    map: { display: true, color: 0x665a4e, scale: 1 },
    rooms: [
        { rect: [-5.6, -2.6, 5.6, 4.4], surface: "shack", zoom: false },
        { rect: [1.5, -5.5, 6, -2.5], surface: "asphalt", zoom: false },
    ],
    zoom: { outMargin: null },
    zoomRegions: [
        { in: [-5.6, -2.6, 5.6, 4.4], out: [-5.9, -3, 5.9, 4.6] },
    ],
    walls: [],
    objs: [
        { type: "shack_wall_bot", pos: [-1.49, -2.4] },
        { type: "shack_wall_side_left", pos: [-5.55, 0.69] },
        { type: "shack_wall_top", pos: [-0.3, 4.33] },
        { type: "shack_wall_side_right", pos: [5.55, 0.95] },
        { type: "crate_01", pos: [7.9, 2.85], scale: 0.8, inheritOri: false },
        { type: "barrel_01", pos: [7.45, -0.9], scale: 0.85 },
        { type: pick({ loot_tier_2: 1 }), pos: [-2, 0.8] },
        { type: pick({ loot_tier_1: 1, "": 1 }), pos: [2, 0.8] },
    ],
    art: {
        floor: [
            { sprite: "map-building-shack-floor-01.img", scale: 0.5 },
        ],
        ceiling: [
            { sprite: "map-building-shack-ceiling-01.img", scale: 0.667 },
        ],
    },
    ceiling: {
        vision: { width: 4 },
        destroy: { wallCount: 2, particle: "shackBreak", particleCount: 25, residue: "map-shack-res-01.img" },
    },
}, {
    shack_01: {},
    shack_01x: {
        ceilingImgs: [
            { sprite: "map-snow-05.img", pos: [-4, 2.5], scale: 0.667, rot: 0 },
            { sprite: "map-snow-04.img", pos: [3.5, -0.5], scale: 0.667, rot: 0 },
        ],
    },
});

export const Shack03a = defineBuilding({
    zIdx: 1,
    map: { display: true },
    mapShapes: [
        { rect: [-8.75, 1, -6.75, 5], color: 0x5e2d03 },
        { rect: [3, -5.75, 7, -3.75], color: 0x5e2d03 },
        { rect: [-7, -4, 9, 7], color: 0x394842 },
        { rect: [-12.65, -5, -8.65, 19], color: 0x5e2d03 },
    ],
    terrain: { bridge: { nearbyWidthMult: 1 }, nearbyRiver: { radMin: 0.75, radMax: 1.5, facingOri: 1 } },
    bridge: { land: [[-13, -9, 9.5, 0.5]], water: [[-14, 9.5, -7, 21.5]] },
    rooms: [
        { rect: [-7, -4, 9, 7], surface: "shack", zoom: false },
        { rect: [-12.65, -5, -8.65, 19], surface: "shack", zoom: false },
        { rect: [-8.75, 1, -6.75, 5], surface: "shack", zoom: false },
        { rect: [3, -5.75, 7, -3.75], surface: "shack", zoom: false },
    ],
    zoom: { outMargin: null },
    zoomRegions: [
        { in: [-6.75, -3.75, 8.75, 6.75] },
    ],
    walls: [
        { family: "shack_wall_ext", from: [-6.5, -4], to: [-6.5, 7], gaps: [[1, 5]] },
        { family: "shack_wall_ext", from: [-6, 6.5], to: [8, 6.5] },
        { family: "shack_wall_ext", from: [8.5, -3], to: [8.5, 7] },
        { family: "shack_wall_ext", from: [-6, -3.5], to: [9, -3.5], gaps: [[3, 7]] },
    ],
    objs: [
        { type: "pot_01", pos: [-4.25, -1.25] },
        { type: "pot_01", pos: [-1.25, -1.25] },
        { type: "table_01", pos: [5.5, 4] },
        { type: "barrel_01", pos: [-4.75, -5.75], scale: 0.9 },
        { type: "crate_20", pos: [-1, -5.75] },
        { type: "loot_tier_leaf_pile", pos: [-10.65, 16] },
    ],
    art: {
        floor: [
            { sprite: "map-building-shack-floor-03.img", scale: 0.5 },
            { sprite: "map-building-hut-floor-02.img", pos: [-10.65, 7], scale: 0.5 },
        ],
        ceiling: [
            { sprite: "map-building-shack-ceiling-03.img", pos: [0.5, 0.5], scale: 0.667, tint: 0x9f9f9f },
        ],
    },
    ceiling: {
        vision: { width: 4 },
        destroy: { wallCount: 3, particle: "shackGreenBreak", particleCount: 30, residue: "map-shack-res-03.img" },
    },
}, {
    shack_03a: {},
    shack_03x: { ceilingImgs: [{ sprite: "map-snow-01.img", pos: [3.75, 1.75], scale: 0.5, rot: 1 }] },
});

export const Shack03b = defineBuilding({
    zIdx: 1,
    map: { display: true },
    mapShapes: [
        { rect: [-8.75, 1, -6.75, 5], color: 0x5e2d03 },
        { rect: [3, -5.75, 7, -3.75], color: 0x5e2d03 },
        { rect: [-7, -4, 9, 7], color: 0x577066 },
        { rect: [-12.65, -3, -8.65, 21], color: 0x5e2d03 },
    ],
    terrain: { waterEdge: { dir: { x: 0, y: 1 }, distMin: 4, distMax: 5 } },
    bridge: { land: [[-13, -9, 9.5, 0.5]], water: [[-14, 9.5, -7, 21.5]] },
    rooms: [
        { rect: [-7, -4, 9, 7], surface: "shack", zoom: false },
        { rect: [-12.65, -3, -8.65, 21], surface: "shack", zoom: false },
        { rect: [-8.75, 1, -6.75, 5], surface: "shack", zoom: false },
        { rect: [3, -5.75, 7, -3.75], surface: "shack", zoom: false },
    ],
    zoom: { outMargin: null },
    zoomRegions: [
        { in: [-6.75, -3.75, 8.75, 6.75] },
    ],
    walls: [
        { family: "shack_wall_ext", from: [-6.5, -4], to: [-6.5, 7], gaps: [[1, 5]] },
        { family: "shack_wall_ext", from: [-6, 6.5], to: [8, 6.5] },
        { family: "shack_wall_ext", from: [8.5, -3], to: [8.5, 7] },
        { family: "shack_wall_ext", from: [-6, -3.5], to: [9, -3.5], gaps: [[3, 7]] },
    ],
    objs: [
        { type: "pot_01", pos: [-4.25, -1.25] },
        { type: "pot_01", pos: [-1.25, -1.25] },
        { type: "table_01", pos: [5.5, 4] },
        { type: "barrel_01", pos: [-4.75, -5.75], scale: 0.9 },
        { type: "crate_20", pos: [-1, -5.75] },
        { type: "loot_tier_leaf_pile", pos: [-10.65, 16] },
    ],
    art: {
        floor: [
            { sprite: "map-building-shack-floor-03.img", scale: 0.5 },
            { sprite: "map-building-hut-floor-02.img", pos: [-10.65, 9], scale: 0.5 },
        ],
        ceiling: [
            { sprite: "map-building-shack-ceiling-03.img", pos: [0.5, 0.5], scale: 0.667 },
        ],
    },
    ceiling: {
        vision: { width: 4 },
        destroy: { wallCount: 3, particle: "shackGreenBreak", particleCount: 30, residue: "map-shack-res-03.img" },
    },
}, {
    shack_03b: {},
});
