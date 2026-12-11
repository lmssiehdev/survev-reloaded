import { defineBuilding, pick } from "../layout.ts";

export const Warehouse01 = defineBuilding({
    zIdx: 1,
    map: { display: true },
    mapShapes: [
        { rect: [24, -12.25, 30, 12.25], color: 0x999999 },
        { rect: [-30, -12.25, -24, 12.25], color: 0x999999 },
        { rect: [-24.5, -12.25, 24.5, 12.25], color: 0x5a433a },
    ],
    rooms: [
        { rect: [-32, -12.5, 32, 12.5], surface: "warehouse", zoom: false },
    ],
    zoom: { outMargin: null },
    zoomRegions: [
        { in: [-24.5, -12.25, 24.5, 12.25], out: [-32, -12.5, 32, 12.5] },
    ],
    bounds: [[-35, -16, 35, 16]],
    walls: [],
    objs: [
        { type: "warehouse_wall_side", pos: [0, 11.9] },
        { type: "warehouse_wall_edge", pos: [-24.4, 8.2] },
        { type: "warehouse_wall_edge", pos: [24.4, 8.2] },
        { type: "warehouse_wall_side", pos: [0, -11.9] },
        { type: "warehouse_wall_edge", pos: [-24.4, -8.2] },
        { type: "warehouse_wall_edge", pos: [24.4, -8.2] },
        { type: "crate_01", pos: [-21.25, 8.75], ignoreMapSpawnReplacement: true, inheritOri: false, slot: "crate_01" },
        { type: "crate_04", pos: [-16.25, 8.75], ori: 1 },
        {
            type: "crate_01",
            pos: [-21.25, -8.75],
            ignoreMapSpawnReplacement: true,
            inheritOri: false,
            slot: "crate_01",
        },
        { type: "barrel_01", pos: [-16.5, -8.75], scale: 0.9 },
        { type: "crate_01", pos: [21.25, 8.75], ignoreMapSpawnReplacement: true, inheritOri: false, slot: "crate_01" },
        { type: "barrel_01", pos: [16.5, 8.75], scale: 0.9 },
        { type: "crate_04", pos: [16.25, -8.75], ori: 1 },
        { type: "crate_01", pos: [21.25, -8.75], ignoreMapSpawnReplacement: true, inheritOri: false, slot: "crate_01" },
        {
            type: pick({ crate_02: 1, crate_01: 3 }),
            pos: [0, 0],
            ignoreMapSpawnReplacement: true,
            inheritOri: false,
            slot: "crate_02",
        },
        { type: "crate_01", pos: [5, 0], ignoreMapSpawnReplacement: true, inheritOri: false, slot: "crate_01" },
        { type: "crate_01", pos: [-5, 0], ignoreMapSpawnReplacement: true, inheritOri: false, slot: "crate_01" },
        { type: "crate_04", pos: [0, 5] },
        { type: "crate_04", pos: [0, -5] },
        { type: "", pos: [-9, 6], slot: "candle_lit_01" },
        { type: "", pos: [9, -6], slot: "candle_lit_01" },
    ],
    art: {
        floor: [
            { sprite: "map-building-warehouse-floor-01.img", pos: [-15.615, 0], scale: 0.5 },
            { sprite: "map-building-warehouse-floor-01.img", pos: [15.615, 0], scale: 0.5, rot: 2 },
        ],
        ceiling: [
            { sprite: "map-building-warehouse-ceiling-01.img", scale: 1 },
        ],
    },
    ceiling: { vision: { dist: 8, width: 5 } },
}, {
    warehouse_01: {},
    warehouse_01f: {
        slots: { "crate_01": "", "crate_02": "" },
        objs: [
            { type: "crate_01", pos: [-21.25, 8.75], ignoreMapSpawnReplacement: false, inheritOri: false },
            { type: "crate_01", pos: [-21.25, -8.75], ignoreMapSpawnReplacement: false, inheritOri: false },
            { type: "crate_01", pos: [21.25, 8.75], ignoreMapSpawnReplacement: false, inheritOri: false },
            { type: "crate_01", pos: [21.25, -8.75], ignoreMapSpawnReplacement: false, inheritOri: false },
            {
                type: pick({ crate_02: 1, crate_01: 3 }),
                pos: [0, 0],
                ignoreMapSpawnReplacement: false,
                inheritOri: false,
            },
            { type: "crate_01", pos: [5, 0], ignoreMapSpawnReplacement: false, inheritOri: false },
            { type: "crate_01", pos: [-5, 0], ignoreMapSpawnReplacement: false, inheritOri: false },
        ],
    },
    warehouse_01h: { slots: { "candle_lit_01": "candle_lit_01" } },
    warehouse_01x: {
        ceilingImgs: [
            { sprite: "map-snow-04.img", pos: [7.5, 5], scale: 0.9, rot: 1 },
            { sprite: "map-snow-05.img", pos: [-8.5, 4], scale: 0.9, rot: 2 },
            { sprite: "map-snow-06.img", pos: [22.25, 11.25], scale: 0.75, rot: 0 },
            { sprite: "map-snow-06.img", pos: [-22.25, -11.25], scale: 0.75, rot: 2 },
        ],
    },
});

export const Warehouse02 = defineBuilding({
    zIdx: 1,
    map: { display: true },
    mapShapes: [
        { rect: [22, -12.25, 28, 12.25], color: 0x999999 },
        { rect: [-28, -12.25, -22, 12.25], color: 0x999999 },
        { rect: [-22.5, -12.25, 22.5, 12.25], color: 0x222e40 },
    ],
    rooms: [
        { rect: [-27.5, -12.5, 27.5, 12.5], surface: "warehouse", zoom: false },
    ],
    zoom: { outMargin: null },
    zoomRegions: [
        { in: [-22, -12.25, 22, 12.25], out: [-27.5, -12.5, 27.5, 12.5] },
    ],
    walls: [
        { family: "metal_wall_ext", from: [-21.5, 12], to: [21.5, 12] },
        { family: "metal_wall_ext", from: [-21.9, -12.5], to: [-21.9, -4.5] },
        { family: "metal_wall_ext", from: [-21.9, 4.5], to: [-21.9, 12.5] },
        { family: "metal_wall_ext", from: [21.9, -12.5], to: [21.9, -4.5] },
        { family: "metal_wall_ext", from: [21.9, 4.5], to: [21.9, 12.5] },
        { family: "metal_wall_ext", from: [-21.5, -12], to: [21.5, -12] },
    ],
    objs: [
        { type: "crate_01", pos: [-18.75, 8.75], ignoreMapSpawnReplacement: true, inheritOri: false },
        { type: "barrel_01", pos: [-14, 8.75], scale: 0.9 },
        { type: "crate_06", pos: [-18.75, -6] },
        { type: pick({ loot_tier_1: 1, "": 1 }), pos: [-19.5, -9.5] },
        { type: "crate_06", pos: [18.75, 6] },
        { type: pick({ loot_tier_1: 1, "": 1 }), pos: [19.5, 9.5] },
        { type: "crate_01", pos: [18.75, -8.75], ignoreMapSpawnReplacement: true, inheritOri: false },
        { type: "barrel_01", pos: [14, -8.75], scale: 0.9 },
        { type: pick({ crate_08: 24, crate_09: 1 }), pos: [0, 0], inheritOri: false },
        { type: "crate_01", pos: [0, 5], ignoreMapSpawnReplacement: true, inheritOri: false },
        { type: "crate_01", pos: [0, -5], ignoreMapSpawnReplacement: true, inheritOri: false },
        { type: "crate_06", pos: [4, -5], ori: 1 },
        { type: "crate_06", pos: [-4, 5], ori: 1 },
        { type: "barrel_01", pos: [4.5, 0], scale: 0.9, inheritOri: false },
        { type: "barrel_01", pos: [-4.5, 0], scale: 0.9, inheritOri: false },
    ],
    art: {
        floor: [
            { sprite: "map-building-warehouse-floor-02.img", pos: [-13.72, 0], scale: 0.5, rot: 0 },
            { sprite: "map-building-warehouse-floor-02.img", pos: [13.72, 0], scale: 0.5, rot: 2 },
        ],
        ceiling: [
            { sprite: "map-building-warehouse-ceiling-02.img", scale: 1 },
        ],
    },
    ceiling: { vision: { dist: 8, width: 5 } },
}, {
    warehouse_02: {},
    warehouse_02x: {
        ceilingImgs: [{ sprite: "map-snow-04.img", pos: [0, 4], scale: 1, rot: 0 }, {
            sprite: "map-snow-06.img",
            pos: [20.25, -9.75],
            scale: 0.75,
            rot: 1,
        }, { sprite: "map-snow-06.img", pos: [-20.25, 9.75], scale: 0.75, rot: 3 }],
    },
});

export const Warehouse03 = defineBuilding({
    zIdx: 1,
    map: { display: true },
    mapShapes: [
        { rect: [24, -12.25, 30, 12.25], color: 0x999999 },
        { rect: [-30, -12.25, -24, 12.25], color: 0x999999 },
        { rect: [-24.5, -12.25, 24.5, 12.25], color: 0x5a433a },
    ],
    rooms: [
        { rect: [-32, -12.5, 32, 12.5], surface: "warehouse", zoom: false },
    ],
    zoom: { outMargin: null },
    zoomRegions: [
        { in: [-24.5, -12.25, 24.5, 12.25], out: [-32, -12.5, 32, 12.5] },
    ],
    bounds: [[-35, -16, 35, 16]],
    walls: [],
    objs: [
        { type: "house_door_02", pos: [-11.5, 9.5], ori: 2 },
        { type: "warehouse_wall_side", pos: [0, 11.9] },
        { type: "warehouse_wall_edge_2", pos: [-24.4, 5.25] },
        { type: "warehouse_wall_edge", pos: [24.4, 8.2] },
        { type: "warehouse_wall_side", pos: [0, -11.9] },
        { type: "warehouse_wall_edge", pos: [24.4, -8.2] },
        { type: "warehouse_wall_int", pos: [-11.5, 10.5] },
        { type: "warehouse_column", pos: [-11.5, 0] },
        { type: "warehouse_column", pos: [-11.5, 4.9] },
        { type: "rail_4", pos: [-11.5, 3] },
        { type: "bridge_rail_12", pos: [-18, 0], ori: 1 },
        { type: "barrel_01", pos: [17, 9.25], scale: 0.9 },
        { type: "barrel_01", pos: [4.5, 4], scale: 0.9 },
        { type: "barrel_01", pos: [-27, 3], scale: 0.9 },
        { type: "case_08", pos: [-21.75, 8.5], ori: 1, slot: "case_08" },
        { type: "crate_01", pos: [21.25, 8.75], ignoreMapSpawnReplacement: true },
        {
            type: pick({ crate_01: 4, crate_02: 1 }),
            pos: [16, -8.5],
            ignoreMapSpawnReplacement: true,
            inheritOri: false,
        },
        { type: "crate_01", pos: [-3, 8.75], ignoreMapSpawnReplacement: true },
        { type: "crate_01", pos: [-8.25, -8.75], ignoreMapSpawnReplacement: true },
        { type: "crate_01", pos: [-13, -8.75], ignoreMapSpawnReplacement: true },
        { type: "crate_03", pos: [6.5, 9.25], inheritOri: false, slot: "crate_03" },
        { type: "crate_04", pos: [2, 8.5] },
        { type: "crate_04", pos: [10.75, -8.5] },
        { type: "crate_06", pos: [12.75, -1], ori: 1 },
        { type: "crate_06", pos: [1, 3], ori: 1 },
        { type: "crate_06", pos: [-17, -8.5], ori: 1 },
        { type: "crate_06", pos: [-21, 2.25] },
    ],
    art: {
        floor: [
            { sprite: "map-building-warehouse-floor-03.img", pos: [-15.615, 0], scale: 0.5 },
            { sprite: "map-building-warehouse-floor-01.img", pos: [15.615, 0], scale: 0.5, rot: 2 },
        ],
        ceiling: [
            { sprite: "map-building-warehouse-ceiling-01.img", scale: 1 },
        ],
    },
    ceiling: { vision: { dist: 8, width: 5 } },
}, {
    warehouse_03: {},
    warehouse_03sv: { slots: { "case_08": "case_08sv" } },
    warehouse_03d: { slots: { "case_08": "case_08d" } },
    warehouse_03x: {
        slots: { "crate_03": pick({ crate_03: 3, crate_03x: 1 }) },
        ceilingImgs: [
            { sprite: "map-snow-04.img", pos: [7.5, 5], scale: 0.9, rot: 1 },
            { sprite: "map-snow-05.img", pos: [-8.5, 4], scale: 0.9, rot: 2 },
            { sprite: "map-snow-06.img", pos: [22.25, 11.25], scale: 0.75, rot: 0 },
            { sprite: "map-snow-06.img", pos: [-22.25, -11.25], scale: 0.75, rot: 2 },
        ],
    },
});
