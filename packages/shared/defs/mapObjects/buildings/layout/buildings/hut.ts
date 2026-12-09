import { defineBuilding, pick } from "../layout.ts";

export const Hut01 = defineBuilding({
    map: { display: true },
    mapShapes: [
        { rect: [-7, -7, 7, 7], color: 0xe7a847 },
        { rect: [-2, -30.9, 2, -6.899999999999999], color: 0x5e2d03 },
    ],
    terrain: { waterEdge: { dir: { x: 0, y: 1 }, distMin: -8.5, distMax: 0 } },
    rooms: [
        { rect: [-7, -7, 7, 7], surface: "shack", zoom: false },
        { rect: [-2, -30.9, 2, -6.899999999999999], surface: "shack", zoom: false },
    ],
    zoom: { outMargin: null },
    zoomRegions: [
        { in: [-6, -6, 6, 6] },
    ],
    walls: [
        { family: "hut_wall_int", from: [-6, -6.5], to: [6, -6.5], gaps: [[-2, 2]] },
        {
            family: "hut_wall_int",
            from: [-6.5, 7],
            to: [-6.5, -7],
            windows: [{ at: 0.5, type: "hut_window_open_01", ori: 0, offset: -0.25, draw: "between" }],
        },
        { family: "hut_wall_int", from: [-6, 6.5], to: [6, 6.5] },
        { family: "hut_wall_int", from: [6.5, -7], to: [6.5, 7] },
    ],
    objs: [
        { type: pick({ pot_01: 2, "": 1 }), pos: [4.5, 4.5] },
        { type: pick({ pot_01: 2, "": 1 }), pos: [4.5, -4.5] },
        { type: pick({ pot_01: 2, "": 1 }), pos: [-4.5, 4.5] },
        { type: pick({ pot_01: 2, "": 1 }), pos: [-4.5, -4.5] },
        { type: "pot_01", pos: [0, 0], slot: "pot_01" },
    ],
    art: {
        floor: [
            { sprite: "map-building-hut-floor-01.img", pos: [0, 0], scale: 0.5 },
            { sprite: "map-building-hut-floor-02.img", pos: [0, -18.9], scale: 0.5 },
        ],
        ceiling: [
            { sprite: "map-building-hut-ceiling-01.img", scale: 0.667 },
        ],
    },
    ceiling: {
        vision: { width: 4 },
        destroy: { wallCount: 2, particle: "hutBreak", particleCount: 25, residue: "map-hut-res-01.img" },
    },
}, {
    hut_01: {},
    hut_01bh: { slots: { "pot_01": pick({ pot_01: 1, barrel_05: 2, "": 1 }) } },
    hut_01x: {
        ceilingImgs: [{ sprite: "map-snow-04.img", pos: [4.5, 0.5], scale: 0.667, rot: 0 }, {
            sprite: "map-snow-05.img",
            pos: [-0.5, 5],
            scale: 0.667,
            rot: 1,
        }],
    },
});

export const Hut02 = defineBuilding({
    map: { display: true, displayType: "hut_01" },
    mapShapes: [
        { rect: [-7, -7, 7, 7], color: 0xe7a847 },
        { rect: [-2, -30.9, 2, -6.899999999999999], color: 0x5e2d03 },
    ],
    terrain: { waterEdge: { dir: { x: 0, y: 1 }, distMin: -8.5, distMax: 0 } },
    rooms: [
        { rect: [-7, -7, 7, 7], surface: "shack", zoom: false },
        { rect: [-2, -30.9, 2, -6.899999999999999], surface: "shack", zoom: false },
    ],
    zoom: { outMargin: null },
    zoomRegions: [
        { in: [-6, -6, 6, 6] },
    ],
    walls: [
        { family: "hut_wall_int", from: [-6, -6.5], to: [6, -6.5], gaps: [[-2, 2]] },
        {
            family: "hut_wall_int",
            from: [-6.5, 7],
            to: [-6.5, -7],
            windows: [{ at: 0.5, type: "hut_window_open_01", ori: 0, offset: -0.25, draw: "between" }],
        },
        { family: "hut_wall_int", from: [-6, 6.5], to: [6, 6.5] },
        { family: "hut_wall_int", from: [6.5, -7], to: [6.5, 7] },
    ],
    objs: [
        { type: pick({ pot_01: 2, "": 1 }), pos: [4.5, 4.5] },
        { type: pick({ pot_01: 2, "": 1 }), pos: [4.5, -4.5] },
        { type: pick({ pot_01: 2, "": 1 }), pos: [-4.5, 4.5] },
        { type: pick({ pot_01: 2, "": 1 }), pos: [-4.5, -4.5] },
        { type: "pot_02", pos: [0, 0] },
    ],
    art: {
        floor: [
            { sprite: "map-building-hut-floor-01.img", pos: [0, 0], scale: 0.5 },
            { sprite: "map-building-hut-floor-02.img", pos: [0, -18.9], scale: 0.5 },
        ],
        ceiling: [
            { sprite: "map-building-hut-ceiling-02.img", scale: 0.667 },
        ],
    },
    ceiling: {
        vision: { width: 4 },
        destroy: { wallCount: 2, particle: "hutBreak", particleCount: 25, residue: "map-hut-res-01.img" },
    },
}, {
    hut_02: {},
});

export const Hut03 = defineBuilding({
    map: { display: true },
    mapShapes: [
        { rect: [-7, -7, 7, 7], color: 0x769441 },
        { rect: [-2, -30.9, 2, -6.899999999999999], color: 0x5e2d03 },
    ],
    terrain: { waterEdge: { dir: { x: 0, y: 1 }, distMin: -8.5, distMax: 0 } },
    rooms: [
        { rect: [-7, -7, 7, 7], surface: "shack", zoom: false },
        { rect: [-2, -30.9, 2, -6.899999999999999], surface: "shack", zoom: false },
    ],
    zoom: { outMargin: null },
    zoomRegions: [
        { in: [-6, -6, 6, 6] },
    ],
    walls: [
        { family: "hut_wall_int", from: [-6, -6.5], to: [6, -6.5], gaps: [[-2, 2]] },
        {
            family: "hut_wall_int",
            from: [-6.5, 7],
            to: [-6.5, -7],
            windows: [{ at: 0.5, type: "hut_window_open_01", ori: 0, offset: -0.25, draw: "between" }],
        },
        { family: "hut_wall_int", from: [-6, 6.5], to: [6, 6.5] },
        { family: "hut_wall_int", from: [6.5, -7], to: [6.5, 7] },
    ],
    objs: [
        { type: pick({ pot_01: 2, "": 1 }), pos: [4.5, 4.5] },
        { type: pick({ pot_01: 2, "": 1 }), pos: [4.5, -4.5] },
        { type: pick({ pot_01: 2, "": 1 }), pos: [-4.5, 4.5] },
        { type: pick({ pot_01: 2, "": 1 }), pos: [-4.5, -4.5] },
        { type: "pot_05", pos: [0, 0] },
    ],
    art: {
        floor: [
            { sprite: "map-building-hut-floor-01.img", pos: [0, 0], scale: 0.5 },
            { sprite: "map-building-hut-floor-02.img", pos: [0, -18.9], scale: 0.5 },
        ],
        ceiling: [
            { sprite: "map-building-hut-ceiling-03.img", scale: 0.667 },
        ],
    },
    ceiling: {
        vision: { width: 4 },
        destroy: { wallCount: 2, particle: "hutBreak", particleCount: 25, residue: "map-hut-res-01.img" },
    },
}, {
    hut_03: {},
});

export const Hut04 = defineBuilding({
    map: { display: true },
    mapShapes: [
        { rect: [-15.25, -6.25, 9.75, 10.75], color: 0xe7a847 },
        { rect: [-13.25, -10.75, 9.75, -6.25], color: 0x5e2d03 },
        { rect: [9.7, -10.75, 15.3, 8.75], color: 0x5e2d03 },
        { rect: [-2, -34.5, 2, -10.5], color: 0x5e2d03 },
    ],
    terrain: { waterEdge: { dir: { x: 0, y: 1 }, distMin: -12.5, distMax: 0 } },
    rooms: [
        { rect: [-15.25, -6.25, 9.75, 10.75], surface: "shack", zoom: false },
        { rect: [-13.25, -10.75, 9.75, -6.25], surface: "shack", zoom: false },
        { rect: [9.75, -10.75, 15.25, 8.75], surface: "shack", zoom: false },
        { rect: [-2, -34.75, 2, -10.75], surface: "shack", zoom: false },
    ],
    zoom: { outMargin: null },
    zoomRegions: [
        { in: [-14.25, -5.25, 8.75, 9.75] },
    ],
    walls: [
        { family: "hut_wall_int", from: [-4.75, -0.25], to: [-4.75, 9.75] },
        {
            family: "hut_wall_int",
            from: [-14.25, 10.25],
            to: [8.75, 10.25],
            windows: [{ at: 1.25, type: "hut_window_open_01", ori: 1, offset: 0.25 }],
        },
        {
            family: "hut_wall_int",
            from: [-14.75, 10.75],
            to: [-14.75, -6.25],
            windows: [{ at: 2.25, type: "hut_window_open_01", ori: 0, offset: -0.25, draw: "between" }],
        },
        {
            family: "hut_wall_int",
            from: [-14.25, -5.75],
            to: [8.75, -5.75],
            gaps: [[-9.25, -5.25]],
            windows: [{ at: 1.25, type: "hut_window_open_01", ori: 1, offset: -0.25, draw: "between" }],
        },
        { family: "hut_wall_int", from: [9.25, -6.25], to: [9.25, 10.75], gaps: [[-0.25, 3.75]] },
    ],
    objs: [
        { type: "chest_01", pos: [6.25, -3.5], ori: 2 },
        { type: "table_01", pos: [-2, 7], ori: 1 },
        { type: pick({ barrel_02: 1, barrel_05: 1 }), pos: [4.25, 8], ori: 1, scale: 0.9 },
        { type: pick({ barrel_02: 1, barrel_05: 1 }), pos: [7, 6.25], ori: 1, scale: 0.9 },
        { type: "pot_01", pos: [-7, 8], ori: 1 },
        { type: "pot_01", pos: [-12.5, -3.5], ori: 1 },
        { type: "bed_sm_01", pos: [-12.5, 6] },
        { type: "bollard_01", pos: [12.5, 7.75], ori: 1 },
        { type: "gun_mount_06", pos: [-6.1, 3], ori: -1 },
    ],
    art: {
        floor: [
            { sprite: "map-building-hut-floor-03.img", pos: [0, 0], scale: 0.5 },
            { sprite: "map-building-hut-floor-02.img", pos: [0, -22.75], scale: 0.5 },
        ],
        ceiling: [
            { sprite: "map-building-hut-ceiling-04.img", pos: [-2, 2], scale: 0.5 },
        ],
    },
    ceiling: {
        vision: { width: 4 },
        destroy: { wallCount: 5, particle: "hutBreak", particleCount: 25, residue: "map-hut-res-02.img" },
    },
}, {
    hut_04: {},
});

export const Hut02x = defineBuilding({
    map: { display: true, displayType: "hut_01x" },
    mapShapes: [
        { rect: [-7, -7, 7, 7], color: 0xe7a847 },
        { rect: [-2, -30.9, 2, -6.899999999999999], color: 0x5e2d03 },
    ],
    terrain: { waterEdge: { dir: { x: 0, y: 1 }, distMin: -8.5, distMax: 0 } },
    rooms: [
        { rect: [-7, -7, 7, 7], surface: "shack", zoom: false },
        { rect: [-2, -30.9, 2, -6.899999999999999], surface: "shack", zoom: false },
    ],
    zoom: { outMargin: null },
    zoomRegions: [
        { in: [-6, -6, 6, 6] },
    ],
    walls: [
        { family: "hut_wall_int", from: [-6, -6.5], to: [6, -6.5], gaps: [[-2, 2]] },
        {
            family: "hut_wall_int",
            from: [-6.5, 7],
            to: [-6.5, -7],
            windows: [{ at: 0.5, type: "hut_window_open_01", ori: 0, offset: -0.25, draw: "between" }],
        },
        { family: "hut_wall_int", from: [-6, 6.5], to: [6, 6.5] },
        { family: "hut_wall_int", from: [6.5, -7], to: [6.5, 7] },
    ],
    objs: [
        { type: pick({ pot_01: 2, "": 1 }), pos: [4.5, 4.5] },
        { type: pick({ pot_01: 2, "": 1 }), pos: [4.5, -4.5] },
        { type: pick({ pot_01: 2, "": 1 }), pos: [-4.5, 4.5] },
        { type: pick({ pot_01: 2, "": 1 }), pos: [-4.5, -4.5] },
        { type: "pot_02", pos: [0, 0] },
    ],
    art: {
        floor: [
            { sprite: "map-building-hut-floor-01.img", pos: [0, 0], scale: 0.5 },
            { sprite: "map-building-hut-floor-02.img", pos: [0, -18.9], scale: 0.5 },
        ],
        ceiling: [
            { sprite: "map-building-hut-ceiling-02.img", scale: 0.667 },
            { sprite: "map-snow-04.img", pos: [4.5, 0.5], scale: 0.667, rot: 0 },
            { sprite: "map-snow-05.img", pos: [0.5, -4.5], scale: 0.667, rot: 3 },
        ],
    },
    ceiling: {
        vision: { width: 4 },
        destroy: { wallCount: 2, particle: "hutBreak", particleCount: 25, residue: "map-hut-res-01.img" },
    },
}, {
    hut_02x: {},
});
