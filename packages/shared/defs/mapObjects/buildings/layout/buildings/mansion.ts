import { defineBuilding, pick } from "../layout.ts";
import { defineStructure } from "../structure.ts";

export const Mansion01 = defineBuilding({
    zIdx: 1,
    map: { display: true },
    mapShapes: [
        { rect: [-14, 16, 11, 25], color: 0x845142 },
        { rect: [-5, -25.5, 1, -20.5], color: 0x845142 },
        { rect: [-30.5, -24.5, -10.5, -20.5], color: 0x764339 },
        { rect: [24.25, -1.5, 31.75, 4.5], color: 0x6e6e6e },
        { rect: [-31.5, -20.5, 24.5, 16.5], color: 0x5e392f },
    ],
    rooms: [
        { rect: [-31.5, -20.5, 24.5, 16.5], surface: "tile", zoom: false },
        { rect: [-14, 16, 11, 25], surface: "tile", zoom: false },
        { rect: [-20, -20, 20, 20], surface: "tile", zoom: false },
        { rect: [-32, -25, -10, -9], surface: "asphalt", zoom: false },
        { rect: [-31, -9, -15, -3], surface: "asphalt", zoom: false },
        { rect: [-4, -27, 0, -21], surface: "asphalt", zoom: false },
        { rect: [25, -1.5, 31, 4.5], surface: "asphalt", zoom: false },
        { rect: [-7, -1, 3, 9], surface: "grass", zoom: false },
        { rect: [-1, 9.75, 3, 16.25], surface: "house", zoom: false },
    ],
    zoom: { outMargin: null },
    zoomRegions: [
        { in: [-32, -24.599999999999998, 2, -20.2], out: [-36, -28.599999999999998, 6, -20.2] },
        { in: [-31.5, -20.5, 24.5, 16.5], out: [-31.5, -20.5, 24.5, 16.5] },
        { in: [-13.5, 16.400000000000002, 10.5, 24.8], out: [-14, 16.400000000000002, -4, 29.8] },
    ],
    walls: [
        {
            family: "brick_wall_ext",
            from: [-31.5, -21],
            to: [-31.5, 17],
            windows: [{ at: -10.5, ori: 0, offset: -0.25 }, { at: 11.5, ori: 0, offset: -0.25 }],
        },
        { family: "brick_wall_ext", from: [-31, 16.5], to: [-14, 16.5] },
        { family: "brick_wall_ext", from: [11, 16.5], to: [24, 16.5] },
        { family: "brick_wall_ext", from: [-13.5, 16], to: [-13.5, 25] },
        { family: "brick_wall_ext", from: [-9, 24.5], to: [10, 24.5] },
        { family: "brick_wall_ext", from: [10.5, 16], to: [10.5, 25] },
        {
            family: "brick_wall_ext",
            from: [24.5, -21],
            to: [24.5, 17],
            windows: [{ at: -11.5, ori: 0, offset: 0.25 }, { at: 9.5, ori: 0, offset: 0.25 }],
        },
        {
            family: "brick_wall_ext",
            from: [-10, -20.5],
            to: [24, -20.5],
            gaps: [[-4, 0]],
            windows: [{ at: 15.5, ori: 1, offset: -0.25 }],
        },
        { family: "brick_wall_ext_short", from: [25, 4.5], to: [32, 4.5] },
        { family: "brick_wall_ext_short", from: [25, -1.5], to: [32, -1.5] },
        { family: "mansion_wall_int", from: [-31, -2.5], to: [-19, -2.5] },
        { family: "mansion_wall_int", from: [-31, 5.5], to: [-30, 5.5] },
        { family: "mansion_wall_int", from: [-19.5, -2], to: [-19.5, 5] },
        { family: "mansion_wall_int", from: [-14.5, -8], to: [-14.5, -2] },
        { family: "mansion_wall_int", from: [-14.5, 10], to: [-14.5, 16] },
        { family: "mansion_wall_int", from: [-15, -8.5], to: [6, -8.5], gaps: [[-5, 1]] },
        { family: "mansion_wall_int", from: [-9.5, -20], to: [-9.5, -9] },
        { family: "brick_wall_ext", from: [-7.5, 10], to: [-7.5, 18] },
        { family: "brick_wall_ext", from: [-1.5, 10], to: [-1.5, 18] },
        { family: "brick_wall_ext", from: [3.5, 10], to: [3.5, 18] },
        { family: "brick_wall_ext", from: [-8, 9.5], to: [4, 9.5] },
        { family: "glass_wall", from: [-7.5, -1], to: [-7.5, 9] },
        { family: "glass_wall", from: [3.5, -1], to: [3.5, 9] },
        { family: "glass_wall", from: [-8, -1.5], to: [4, -1.5] },
        { family: "mansion_wall_int", from: [10.5, -9], to: [10.5, 12], doors: [{ from: -1, to: 3 }] },
        { family: "mansion_wall_int", from: [11, 4.5], to: [20, 4.5] },
        { family: "mansion_wall_int", from: [11, -1.5], to: [20, -1.5] },
        { family: "mansion_wall_int", from: [19.5, -1], to: [19.5, 4] },
        { family: "mansion_wall_int", from: [5.5, -20], to: [5.5, -9] },
    ],
    objs: [
        { type: "house_door_01", pos: [-13, 24.9], ori: 3 },
        { type: "house_door_01", pos: [-4, -21], ori: 3 },
        { type: "mansion_column_1", pos: [-5, -24], ori: 1 },
        { type: "mansion_column_1", pos: [1, -24], ori: 1 },
        { type: "saferoom_01", pos: [-25.5, 1.5] },
        { type: "house_door_01", pos: [-19, -2.5], ori: 3 },
        { type: "house_door_03", pos: [-30.25, 5.5], ori: 3 },
        // The closed door overlaps this wall by 0.5 along the same face; spawning the wall
        // after the door makes shots there hit the door, which is drawn on top.
        { type: "mansion_wall_int_13", pos: [-20.5, 5.5], ori: 1 },
        { type: "house_door_01", pos: [-14.5, 6] },
        { type: "stairs_01", pos: [-4.5, 12] },
        { type: "house_door_01", pos: [10.5, 16], ori: 2 },
        { type: "house_door_01", pos: [24, 1.5], ori: 1 },
        { type: "house_door_01", pos: [6, -8.5], ori: 3 },
        { type: pick({ bookshelf_01: 6, bookshelf_02: 1 }), pos: [-27.25, 7.15], ori: 2 },
        { type: pick({ bookshelf_01: 6, bookshelf_02: 1 }), pos: [-27.25, 14.85] },
        { type: pick({ drawers_01: 7, drawers_02: 1 }), pos: [-11.5, -11.75], ori: 3 },
        { type: "stand_01", pos: [-7.5, -10.5] },
        { type: "stand_01", pos: [3.5, -10.5] },
        { type: pick({ bookshelf_01: 6, bookshelf_02: 1 }), pos: [7.25, -16.25], ori: 1 },
        { type: "piano_01", pos: [14.9, -3.25] },
        { type: "toilet_01", pos: [17, 1.5], ori: 3 },
        { type: "refrigerator_01", pos: [22.15, 14.4] },
        { type: "oven_01", pos: [12.75, 6.75], ori: 1 },
        { type: "oven_01", pos: [12.75, 10.25], ori: 1 },
        { type: "table_02", pos: [15.75, -14.25] },
        { type: "", pos: [-2, -8.5] },
        { type: "loot_tier_mansion_floor", pos: [-2, -8.5], slot: "loot_tier_mansion_floor" },
        { type: "", pos: [-21, 9.5], slot: "candle_lit_01" },
        { type: "", pos: [18, -8.5], slot: "candle_lit_01" },
        { type: "", pos: [6, 20.5], slot: "candle_lit_01" },
        { type: "", pos: [-30.15, 15], scale: 0.8, slot: "decal_web_01" },
        { type: "", pos: [1.5, 11.5], ori: 2, slot: "decal_web_01" },
        { type: "", pos: [8.5, 22.5], ori: 3, slot: "decal_web_01" },
        { type: "", pos: [22.5, 14.5], ori: 3, slot: "decal_web_01" },
        { type: "", pos: [22.5, -18.5], ori: 2, slot: "decal_web_01" },
        {
            type: "tree_interior_01",
            pos: [-2, 4],
            scale: 0.6,
            ignoreMapSpawnReplacement: true,
            slot: "tree_interior_01",
        },
        { type: "", pos: [-2.25, 4], slot: "loot_tier_1" },
        { type: "", pos: [-1.75, 4], slot: "loot_tier_1" },
        { type: "", pos: [-2, 4.25], slot: "loot_tier_1" },
        { type: "", pos: [-2, 3.75], slot: "loot_tier_1" },
        {
            type: pick({ bush_01: 25, bush_03: 1, "": 0 }),
            pos: [-4.75, 1.25],
            scale: 0.9,
            ignoreMapSpawnReplacement: true,
            slot: "bush_01",
        },
        {
            type: pick({ bush_01: 25, bush_03: 1, "": 0 }),
            pos: [0.75, 1.25],
            scale: 0.9,
            ignoreMapSpawnReplacement: true,
            slot: "bush_01",
        },
        {
            type: pick({ bush_01: 25, bush_03: 1, "": 0 }),
            pos: [-4.75, 6.75],
            scale: 0.9,
            ignoreMapSpawnReplacement: true,
            slot: "bush_01",
        },
        {
            type: pick({ bush_01: 25, bush_03: 1, "": 0 }),
            pos: [0.75, 6.75],
            scale: 0.9,
            ignoreMapSpawnReplacement: true,
            slot: "bush_01",
        },
        { type: "bush_01", pos: [-8, -23], scale: 0.95, slot: "bush_2" },
        { type: "bush_01", pos: [4, -23], scale: 0.95, slot: "bush_2" },
        { type: "shack_01", pos: [-20.75, 22.5], ori: 2 },
        { type: "crate_01", pos: [13.25, 19.25], scale: 0.9, inheritOri: false },
        { type: "tree_01", pos: [24, 24], slot: "tree_01" },
        { type: "barrel_02", pos: [27, -4] },
        { type: "tree_01", pos: [29, -17.25], scale: 0.7, slot: "tree_01" },
    ],
    art: {
        floor: [
            { sprite: "map-building-mansion-floor-01a.img", pos: [-1.5, 22], scale: 0.5 },
            { sprite: "map-building-mansion-floor-01b.img", pos: [-3.5, -2], scale: 0.5 },
            { sprite: "map-building-mansion-floor-01c.img", pos: [28.5, 1.5], scale: 0.5 },
            { sprite: "map-building-mansion-floor-01d.img", pos: [-15, -24], scale: 0.5 },
        ],
        ceiling: [
            { sprite: "map-building-mansion-ceiling.img", scale: 1 },
        ],
    },
    ceiling: { vision: { dist: 5.5, width: 2.75, linger: 0.5, fadeRate: 6 } },
}, {
    mansion_01: {},
    mansion_03: {
        slots: { "tree_interior_01": "", "bush_01": "bush_03", "bush_2": "bush_03", "tree_01": "tree_interior_01bh" },
        objs: [{ type: "tree_interior_01bh", pos: [-2, 4], scale: 0.9, ignoreMapSpawnReplacement: true }],
    },
    mansion_02: {
        slots: {
            "loot_tier_mansion_floor": "candle_lit_01",
            "candle_lit_01": "candle_lit_01",
            "decal_web_01": "decal_web_01",
            "bush_2": "cache_pumpkin_02",
        },
    },
    mansion_01x: {
        slots: {
            "tree_interior_01": "",
            "loot_tier_1": "loot_tier_1",
            "bush_01": pick({ bush_01: 25, bush_03: 1, "": 999 }),
            "tree_01": "tree_11",
        },
        objs: [{ type: "tree_11", pos: [-2, 4], scale: 0.8, ignoreMapSpawnReplacement: true }],
        ceilingImgs: [
            { sprite: "map-snow-01.img", pos: [6, 19.5], scale: 0.5, rot: 1 },
            { sprite: "map-snow-02.img", pos: [-16, 8], scale: 0.5, rot: 2 },
            { sprite: "map-snow-03.img", pos: [20.25, -1.75], scale: 0.5, rot: 1 },
            { sprite: "map-snow-04.img", pos: [10.25, -13.25], scale: 1, rot: 0 },
            { sprite: "map-snow-05.img", pos: [10.25, 6.25], scale: 1, rot: 0 },
            { sprite: "map-snow-07.img", pos: [-21.25, -20.25], scale: 0.5, rot: 2 },
            { sprite: "map-snow-06.img", pos: [-29.75, 13.25], scale: 0.75, rot: 3 },
        ],
    },
});

export const MansionCellar01 = defineBuilding({
    zIdx: 0,
    map: { display: false },
    rooms: [
        { rect: [11, -10, 25, 16], surface: "brick" },
        { rect: [-1, -10, 11, 10], surface: "brick", zoom: false },
    ],
    zoom: { outMargin: null },
    zoomRegions: [
        { in: [-1, -10.5, 11, 13.5] },
    ],
    walls: [
        { family: "brick_wall_ext_thicker", from: [-2.5, -6], to: [-2.5, 18] },
        { family: "brick_wall_ext_thicker", from: [-4, -7.5], to: [4, -7.5] },
        { family: "brick_wall_ext_thicker", from: [19, -7.5], to: [24, -7.5] },
        { family: "brick_wall_ext_thicker", from: [5.5, -13], to: [5.5, -6] },
        { family: "brick_wall_ext_thicker", from: [7, -11.5], to: [16, -11.5] },
        { family: "brick_wall_ext_thicker", from: [17.5, -13], to: [17.5, -6] },
        { family: "brick_wall_ext_thicker", from: [25.5, -9], to: [25.5, 19], gaps: [[-1, 4]] },
        { family: "brick_wall_ext_thicker", from: [8, 17.5], to: [24, 17.5] },
        { family: "brick_wall_ext_thicker", from: [9.5, 9], to: [9.5, 16] },
        { family: "brick_wall_ext_thicker", from: [3, 10.5], to: [8, 10.5] },
        { family: "brick_wall_ext_thicker", from: [27, 5.5], to: [32, 5.5] },
        { family: "brick_wall_ext_thicker", from: [27, -2.5], to: [32, -2.5] },
        { family: "concrete_wall_ext", from: [31.5, -2], to: [31.5, 5] },
        { family: "brick_wall_ext_thicker", from: [4.5, 12], to: [4.5, 18] },
        { family: "brick_wall_ext", from: [-2, 17.6], to: [4, 17.6] },
    ],
    objs: [
        { type: pick({ barrel_03: 9, barrel_04: 1 }), pos: [8.5, -9.53], ori: 2 },
        { type: pick({ barrel_03: 9, barrel_04: 1 }), pos: [11.5, -9.53], ori: 2 },
        { type: pick({ barrel_03: 9, barrel_04: 1 }), pos: [14.5, -9.53], ori: 2 },
        { type: pick({ barrel_03: 9, barrel_04: 1 }), pos: [12.75, 15.5] },
        { type: pick({ barrel_03: 9, barrel_04: 1 }), pos: [15.75, 15.5] },
        { type: pick({ barrel_03: 9, barrel_04: 1 }), pos: [18.75, 15.5] },
        { type: "crate_01", pos: [22.25, 14.25], scale: 0.75, ignoreMapSpawnReplacement: true },
        { type: pick({ bookshelf_01: 7, bookshelf_02: 1 }), pos: [22.75, 8], ori: 3 },
        { type: "mansion_column_1", pos: [5.5, 1.5], ori: 1 },
        { type: "mansion_column_1", pos: [17.5, 1.5], ori: 1 },
        { type: "barrel_02", pos: [8.5, 1.5], scale: 0.8, slot: "barrel_02" },
        { type: "barrel_01", pos: [11.5, 1.5], scale: 0.8 },
        { type: "barrel_02", pos: [14.5, 1.5], scale: 0.8, slot: "barrel_02" },
        { type: "", pos: [16.5, 7.5], slot: "candle_lit_01" },
        { type: "", pos: [11.5, -5.5], slot: "candle_lit_01" },
        { type: "", pos: [0.5, -4.5], ori: 1, slot: "decal_web_01" },
        { type: "", pos: [22.5, 14.5], ori: 3, slot: "decal_web_01" },
    ],
    art: {
        floor: [
            { sprite: "map-building-mansion-gradient-01.img", pos: [-3.75, 0.25], scale: 4 },
            { sprite: "map-building-mansion-cellar-01a.img", pos: [11.5, 5.5], scale: 0.5 },
            { sprite: "map-building-mansion-cellar-01b.img", pos: [28.5, 1.5], scale: 0.5 },
            { sprite: "map-building-mansion-cellar-01c.img", pos: [11.5, -9], scale: 0.5 },
        ],
        ceiling: [],
    },
    ceiling: { vision: { dist: 5.5, width: 2.75, linger: 0.5, fadeRate: 6 } },
}, {
    mansion_cellar_01: {},
    mansion_cellar_03: { slots: { "barrel_02": "barrel_05" } },
    mansion_cellar_02: {
        slots: { "barrel_02": "pumpkin_01", "candle_lit_01": "candle_lit_01", "decal_web_01": "decal_web_01" },
    },
});

export const Saferoom01 = defineBuilding({
    zIdx: 2,
    map: { display: false, color: 0x665a4e, scale: 1 },
    rooms: [
        { rect: [-6, -4, 6, 4], surface: "container", zoom: false },
    ],
    zoom: { outMargin: null },
    zoomRegions: [
        { in: [-5, -3, 5, 3] },
    ],
    walls: [
        { family: "metal_wall_ext", from: [-5, -3.5], to: [-5, 3.5] },
        { family: "metal_wall_ext", from: [-1.5, 3], to: [4.5, 3] },
        { family: "metal_wall_ext", from: [-4.5, -3], to: [4.5, -3] },
        { family: "metal_wall_ext", from: [5, -3.5], to: [5, 3.5] },
    ],
    objs: [
        { type: pick({ case_01: 1, case_02: 0.025, chest_02: 1 }), pos: [2.5, 0], ori: 3 },
    ],
    art: {
        floor: [
            { sprite: "map-building-saferoom-floor.img", scale: 0.5, tint: 0x5f5f5f },
        ],
        ceiling: [
            { sprite: "map-building-saferoom-ceiling.img", scale: 0.5, tint: 0x5f5f5f },
        ],
    },
}, {
    saferoom_01: {},
});

export const MansionStructure01 = defineStructure({
    teamId: 1,
    layers: [
        { type: "mansion_01", pos: [0, 0] },
        { type: "mansion_cellar_01", pos: [0, 0] },
    ],
    stairs: [
        { rect: [25, -1.0499999999999998, 31, 4.05], down: "west", noCeilingReveal: true },
        { rect: [-1, 10, 3, 17], down: "south" },
    ],
    mask: [[-5, -10.2, 25, 10], [10.01, 10.01, 24.990000000000002, 16.990000000000002]],
}, {
    mansion_structure_01: {},
    mansion_structure_01x: { swap: { mansion_01: "mansion_01x" } },
});

export const MansionStructure02 = defineStructure({
    layers: [
        { type: "mansion_02", pos: [0, 0] },
        { type: "mansion_cellar_02", pos: [0, 0] },
    ],
    stairs: [
        { rect: [25, -1.0499999999999998, 31, 4.05], down: "west", noCeilingReveal: true },
        { rect: [-1, 10, 3, 17], down: "south" },
    ],
    mask: [[-5, -10.2, 25, 10], [10.01, 10.01, 24.990000000000002, 16.990000000000002]],
}, {
    mansion_structure_02: {},
});

export const MansionStructure03 = defineStructure({
    terrain: { grass: true, beach: true },
    layers: [
        { type: "mansion_03", pos: [0, 0] },
        { type: "mansion_cellar_03", pos: [0, 0] },
    ],
    stairs: [
        { rect: [25, -1.0499999999999998, 31, 4.05], down: "west", noCeilingReveal: true },
        { rect: [-1, 10, 3, 17], down: "south" },
    ],
    mask: [[-5, -10.2, 25, 10], [10.01, 10.01, 24.990000000000002, 16.990000000000002]],
}, {
    mansion_structure_03: {},
});
