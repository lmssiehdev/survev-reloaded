import { defineBuilding, pick } from "../layout.ts";
import { defineStructure } from "../structure.ts";

export const BarnBasementStairs01 = defineBuilding({
    zIdx: 2,
    map: { display: false, color: 0x665a4e, scale: 1 },
    rooms: [],
    zoom: { outMargin: null },
    walls: [
        { family: "concrete_wall_ext", from: [4, -2], to: [4, 6] },
    ],
    objs: [
        { type: "concrete_wall_column_4x8", pos: [-2.5, 2] },
        { type: "concrete_wall_column_4x9", pos: [0, -4], ori: 1 },
    ],
    art: {
        floor: [
            { sprite: "map-building-barn-basement-stairs.img", pos: [0, 0], scale: 0.5 },
        ],
        ceiling: [],
    },
}, {
    barn_basement_stairs_01: {},
});

export const BarnBasementFloor01 = defineBuilding({
    zIdx: 0,
    map: { display: false, color: 0x665a4e, scale: 1 },
    rooms: [
        { rect: [-15, -7, 9, 7], surface: "asphalt", zoom: false },
        { rect: [9, -5.5, 15, -1.5], surface: "asphalt", zoom: false },
    ],
    zoom: { outMargin: null },
    zoomRegions: [
        { in: [-4, -7, 8, 7] },
        { in: [7.5, -5.5, 14.5, -1.5] },
    ],
    walls: [
        { family: "concrete_wall_ext", from: [9.5, 6], to: [15.5, 6] },
        { family: "concrete_wall_ext_thicker", from: [15, -5.5], to: [15, 5.5] },
        { family: "concrete_wall_ext_thicker", from: [-16.5, 6], to: [4.5, 6] },
        { family: "concrete_wall_ext_thicker", from: [-15, -8.5], to: [-15, 4.5] },
        { family: "concrete_wall_ext_thicker", from: [-13.5, -7], to: [16.5, -7] },
        { family: "concrete_wall_ext", from: [-4, -5.5], to: [-4, 4.5], gaps: [[-2.5, 1.5]] },
    ],
    objs: [
        { type: "house_door_02", pos: [13.5, 7], ori: 1 },
        { type: "concrete_wall_column_5x10", pos: [7, 2.5] },
        { type: "stone_wall_int_4", pos: [-4, -0.5], ori: 2 },
        { type: "loot_tier_barn_melee", pos: [0.5, -0.5] },
        { type: "bookshelf_01", pos: [1, 3.5] },
        { type: "barn_basement_floor_02", pos: [-8, 0], slot: "barn_basement_floor_02" },
    ],
    art: {
        floor: [
            { sprite: "map-building-barn-basement-floor-01.img", pos: [5.5, -0.5], scale: 0.5 },
        ],
        ceiling: [
            { sprite: "map-building-barn-basement-ceiling-01.img", pos: [5, 0], scale: 1, tint: 0x5e574b },
        ],
    },
}, {
    barn_basement_floor_01: {},
    barn_basement_floor_01d: { slots: { "barn_basement_floor_02": "barn_basement_floor_02d" } },
});

export const BarnBasementFloor02 = defineBuilding({
    zIdx: 0,
    map: { display: false, color: 0x665a4e, scale: 1 },
    rooms: [
        { rect: [0, 0, 0, 0], surface: "asphalt", zoom: false },
    ],
    zoom: { outMargin: null },
    zoomRegions: [
        { in: [-6, -7, 4, 5] },
    ],
    walls: [],
    objs: [
        { type: "chest_04", pos: [-1, -0.5], ori: 1, slot: "chest_04" },
    ],
    art: {
        floor: [
            { sprite: "map-building-barn-basement-floor-02.img", pos: [-2, -0.5], scale: 0.5 },
        ],
        ceiling: [
            { sprite: "map-building-barn-basement-ceiling-02.img", pos: [-1.4, 0], scale: 1, tint: 0x5e574b },
        ],
    },
}, {
    barn_basement_floor_02: {},
    barn_basement_floor_02d: { slots: { "chest_04": "chest_04d" } },
});

export const Barn01 = defineBuilding({
    zIdx: 1,
    map: { display: true },
    mapShapes: [
        { rect: [-5, 10, 5, 14], color: 0xbbb287 },
        { rect: [-24.5, -14.8, 24.5, 10.8], color: 0x3a3d23 },
    ],
    rooms: [
        { rect: [-25, -15.2, 25, 11.2], surface: "house", zoom: false },
        { rect: [-5.5, 9.5, 5.5, 14.5], surface: "house", zoom: false },
    ],
    zoom: { outMargin: null },
    zoomRegions: [
        { in: [-24.5, -14.8, 24.5, 10.8] },
        { in: [-5.5, 9.5, 5.5, 14.5], out: [-5.5, -18.5, 5.5, 18.5] },
    ],
    bounds: [[-28, -18.5, 28, 14.5], [-7, 9, 7, 19]],
    walls: [
        {
            family: "brick_wall_ext",
            from: [-24.5, -15],
            to: [-24.5, 11],
            windows: [{ at: -9.5, ori: 0, offset: -0.25 }, { at: 5.5, ori: 0, offset: -0.25 }],
        },
        {
            family: "brick_wall_ext",
            from: [-24, 10.5],
            to: [24, 10.5],
            gaps: [[-2, 2]],
            windows: [{ at: -19.5, ori: 1, offset: 0.25 }, { at: 19.5, ori: 1, offset: 0.25 }],
        },
        {
            family: "brick_wall_ext",
            from: [-24, -14.5],
            to: [24, -14.5],
            doors: [{ from: -2, to: 2, offset: -0.25 }],
            windows: [{ at: -19.5, ori: 1, offset: -0.25 }, { at: 9.5, ori: 1, offset: -0.25 }],
        },
        { family: "brick_wall_ext", from: [-5.5, 11], to: [-5.5, 15] },
        { family: "brick_wall_ext", from: [5.5, 11], to: [5.5, 15] },
        { family: "brick_wall_ext", from: [-5, 14.5], to: [5, 14.5], doors: [{ from: 2, to: -2, offset: 0.25 }] },
        { family: "brick_wall_ext", from: [24.5, -15], to: [24.5, 11], windows: [{ at: 5.5, ori: 0, offset: 0.25 }] },
        { family: "brick_wall_ext", from: [23.5, -2], to: [23.5, -1] },
        { family: "barn_wall_int", from: [-24, 0.5], to: [-9, 0.5], doors: [{ from: -18, to: -14 }] },
        { family: "barn_wall_int", from: [7, 0.5], to: [14, 0.5] },
        {
            family: "barn_wall_int",
            from: [-24, -4.5],
            to: [-3, -4.5],
            gaps: [[-12, -10]],
            doors: [{ from: -18, to: -14 }],
        },
        { family: "barn_wall_int", from: [-11.5, -14], to: [-11.5, -6] },
        { family: "barn_wall_int", from: [-7.5, 2], to: [-7.5, 10] },
        { family: "barn_wall_int", from: [-3.5, -14], to: [-3.5, -9] },
        { family: "barn_wall_int", from: [14.5, -14], to: [14.5, 10], gaps: [[-1, 5]] },
        { family: "barn_wall_int", from: [15, -1.5], to: [19, -1.5] },
    ],
    objs: [
        { type: "panicroom_01", pos: [19.5, -8], slot: "panicroom_01" },
        { type: "house_door_01", pos: [-3.5, -5], ori: 2 },
        { type: "house_door_01", pos: [14.5, 1] },
        { type: "house_door_02", pos: [23, -1.5], ori: 1, slot: "house_door_02" },
        { type: "barn_column_1", pos: [-8, 1] },
        { type: "barn_column_1", pos: [-11, -5] },
        { type: "barn_column_1", pos: [15, 0] },
        { type: pick({ toilet_01: 5, toilet_02: 1 }), pos: [-7.5, -12], ori: 2 },
        { type: pick({ drawers_01: 7, drawers_02: 1 }), pos: [-12.5, 8.5] },
        { type: pick({ drawers_01: 7, drawers_02: 1 }), pos: [-5.5, 7.25], ori: 1 },
        { type: pick({ drawers_01: 7, drawers_02: 1 }), pos: [-13.5, -9.5], ori: 3 },
        { type: "stand_01", pos: [16.5, 8.5] },
        { type: "stand_01", pos: [3.5, 12.5], ori: 3 },
        { type: "table_01", pos: [8, -8] },
        { type: "oven_01", pos: [12.25, -1.5] },
        { type: "refrigerator_01", pos: [8.75, -1.5] },
        { type: "bush_02", pos: [-22, -2], ignoreMapSpawnReplacement: true },
        { type: "bush_02", pos: [12, 8], ignoreMapSpawnReplacement: true },
        { type: pick({ loot_tier_1: 1, "": 1 }), pos: [-19, -9.5] },
        { type: pick({ loot_tier_1: 1, "": 1 }), pos: [-19, 5.5] },
        { type: "loot_tier_1", pos: [0, 5.5] },
        { type: "", pos: [-4, 17], ori: 2, scale: 0.9, slot: "cache_pumpkin_02" },
        { type: "", pos: [4, 17], ori: 2, scale: 0.9, slot: "cache_pumpkin_02" },
    ],
    art: {
        floor: [
            { sprite: "map-building-barn-floor-01.img", scale: 0.5 },
        ],
        ceiling: [
            { sprite: "map-building-barn-ceiling-01.img", pos: [0, -2], scale: 1 },
            { sprite: "map-building-barn-ceiling-02.img", pos: [0, 13.2], scale: 0.667 },
        ],
    },
    ceiling: { vision: { dist: 5.5, width: 2.75, linger: 0.5, fadeRate: 6 } },
}, {
    barn_01: {},
    barn_02: {
        slots: { "panicroom_01": "barn_basement_structure_01", "house_door_02": "" },
        mapAs: "barn_01",
    },
    barn_02d: {
        slots: { "panicroom_01": "barn_basement_structure_01d", "house_door_02": "" },
        mapAs: "barn_01",
    },
    barn_01h: { slots: { "cache_pumpkin_02": "cache_pumpkin_02" } },
    barn_01x: {
        ceilingImgs: [{ sprite: "map-snow-01.img", pos: [-14.5, 5.5], scale: 0.5, rot: 0 }, {
            sprite: "map-snow-02.img",
            pos: [-0.5, -9],
            scale: 0.5,
            rot: 0,
        }, { sprite: "map-snow-03.img", pos: [14.5, 5.5], scale: 0.5, rot: 0 }],
    },
    barn_02x: {
        slots: { "panicroom_01": "barn_basement_structure_01x", "house_door_02": "" },
        ceilingImgs: [{ sprite: "map-snow-01.img", pos: [-14.5, 5.5], scale: 0.5, rot: 0 }, {
            sprite: "map-snow-02.img",
            pos: [-0.5, -9],
            scale: 0.5,
            rot: 0,
        }, { sprite: "map-snow-03.img", pos: [14.5, 5.5], scale: 0.5, rot: 0 }],
        mapAs: "barn_01",
    },
});

export const Panicroom01 = defineBuilding({
    zIdx: 2,
    map: { display: false, color: 0x665a4e, scale: 1 },
    rooms: [
        { rect: [-4.5, -6, 4.5, 6], surface: "container" },
    ],
    zoom: { outMargin: null },
    walls: [
        { family: "metal_wall_ext", from: [-4, -6], to: [-4, 6] },
        { family: "metal_wall_ext", from: [-3.5, 5.5], to: [-0.5, 5.5] },
        { family: "metal_wall_ext", from: [-3.5, -5.5], to: [3.5, -5.5] },
        { family: "metal_wall_ext", from: [4, -6], to: [4, 6] },
    ],
    objs: [
        { type: "loot_tier_2", pos: [0, -0.05] },
        { type: pick({ loot_tier_1: 1, "": 1 }), pos: [0, 0.05] },
    ],
    art: {
        floor: [
            { sprite: "map-building-panicroom-floor.img", scale: 0.5, tint: 0x5f5f5f },
        ],
        ceiling: [
            { sprite: "map-building-panicroom-ceiling.img", scale: 0.5, tint: 0x5f5f5f },
        ],
    },
}, {
    panicroom_01: {},
});

export const BarnBasementStructure01 = defineStructure({
    bounds: [[-30, -30, 30, 30]],
    layers: [
        { type: "barn_basement_stairs_01", pos: [0, 0] },
        { type: "barn_basement_floor_01", pos: [-10, -0.5] },
    ],
    stairs: [
        { rect: [-0.5, -2, 3.5, 5], down: "south" },
    ],
    mask: [[-24.5, -9.5, -0.5, 7.5], [-0.4900000000000002, -10, 7.51, -2]],
}, {
    barn_basement_structure_01: {},
    barn_basement_structure_01d: { swap: { barn_basement_floor_01: "barn_basement_floor_01d" } },
    barn_basement_structure_01x: { swap: {} },
});
