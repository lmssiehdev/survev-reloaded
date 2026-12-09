import { defineBuilding, pick } from "../layout.ts";

export const HouseRed01 = defineBuilding({
    zIdx: 1,
    map: { display: true, color: 0x621c1c, scale: 1 },
    rooms: [{ rect: [-14.5, -13, 14.5, 13], surface: "house" }],
    bounds: [[-19, -17.5, 19, 17.5]],
    walls: [
        // Exterior
        { family: "brick_wall_ext", exterior: true, from: [-15, 13], to: [15, 13], doors: [{ from: 1, to: -3 }] },
        {
            family: "brick_wall_ext",
            exterior: true,
            from: [-14.5, 12.5],
            to: [-14.5, -12.5],
            windows: [{ at: 6 }, { at: -7 }],
        },
        {
            family: "brick_wall_ext",
            exterior: true,
            from: [-15, -13],
            to: [15, -13],
            doors: [{ from: -2, to: 2 }],
            windows: [{ at: -8.5 }, { at: 8.5 }],
        },
        {
            family: "brick_wall_ext",
            exterior: true,
            from: [14.5, 12.5],
            to: [14.5, -12.5],
            windows: [{ at: -9 }, { at: 3 }],
        },
        // Interior
        { family: "house_wall_int", from: [-14, -1], to: [-5, -1] },
        { family: "house_wall_int", from: [4.5, -12.5], to: [4.5, -3.5], doors: [{ from: -12.5, to: -8.5 }] },
        { family: "house_wall_int", from: [5, -4], to: [14, -4] },
        { family: "house_wall_int", from: [5.5, 4.5], to: [5.5, 12.5] },
        { family: "house_wall_int", from: [6, 7], to: [14, 7], doors: [{ from: 14, to: 10 }] },
    ],
    objs: [
        { type: "house_door_01", pos: [6, 2.5], ori: 2 },
        { type: "house_column_1", pos: [6, 3.5] },
        { type: "house_column_1", pos: [6, -2.5] },
        { type: pick({ toilet_01: 5, toilet_02: 1 }), pos: [8, 10], ori: 1 },
        { type: "stand_01", pos: [12.25, -2], ori: 3 },
        { type: pick({ drawers_01: 7, drawers_02: 1 }), pos: [7.75, -6] },
        { type: "", pos: [-12.25, -3], ori: 1, slot: "stand" },
        { type: "table_01", pos: [-11.25, 1.75] },
        { type: "oven_01", pos: [-7, 11] },
        { type: "refrigerator_01", pos: [-7, 1], ori: 2 },
        { type: "bush_02", pos: [-12, -10.5], slot: "plant", ignoreMapSpawnReplacement: true },
        { type: "", pos: [4.5, -15.5], scale: 0.9, slot: "porch" },
        { type: "", pos: [-5.25, 15.5], scale: 0.9, ori: 2, slot: "porch" },
        { type: "loot_tier_1", pos: [0, 4.5] },
        { type: "", pos: [-10.25, -8.5], slot: "plant_loot" },
        { type: "", pos: [-10, -8.75], slot: "plant_loot" },
        { type: "", pos: [-9.75, -8.25], slot: "plant_loot" },
    ],
    art: {
        floor: [
            { sprite: "map-building-house-floor-01.img", pos: [0, 0], scale: 0.5 },
            { sprite: "map-building-porch-01.img", pos: [-1, 14.5], scale: 0.5, rot: 0 },
            { sprite: "map-building-porch-01.img", pos: [0, -14.5], scale: 0.5, rot: 2 },
        ],
        ceiling: [{ sprite: "map-building-house-ceiling.img", scale: 0.667 }],
    },
    ceiling: {
        vision: { dist: 5.5, width: 2.75, linger: 0.5, fadeRate: 6 },
    },
}, {
    house_red_01: {
        slots: { stand: "stand_01" },
    },
    house_red_01h: {
        slots: { stand: "stand_01", porch: "cache_pumpkin_02" },
    },
    house_red_01x: {
        slots: {
            plant: { type: "tree_interior_11", pos: [-10, -8.5] },
            plant_loot: pick({ loot_tier_surviv: 1 }),
        },
        ceilingImgs: [
            { sprite: "map-snow-01.img", pos: [-5.5, 8.5], scale: 0.5 },
            { sprite: "map-snow-02.img", pos: [4.5, -7], scale: 0.5 },
        ],
    },
});

export const HouseRed02 = defineBuilding({
    zIdx: 1,
    map: { display: true, color: 0x470f0f, scale: 1 },
    rooms: [
        { rect: [-14.5, -13, 14.5, 13], surface: "house" },
    ],
    bounds: [[-19, -19.5, 19, 17.5]],
    walls: [
        {
            family: "brick_wall_ext",
            from: [-15, 13],
            to: [15, 13],
            doors: [{ from: 12, to: 8, offset: 0.25 }],
            windows: [{ at: -8.5, ori: 1, offset: 0.25 }],
        },
        {
            family: "brick_wall_ext",
            from: [-14.5, -12.5],
            to: [-14.5, 12.5],
            windows: [{ at: -7, ori: 0, offset: -0.25 }, { at: 6, ori: 0, offset: -0.25 }],
        },
        {
            family: "brick_wall_ext",
            from: [-15, -13],
            to: [15, -13],
            doors: [{ from: -2, to: 2, offset: -0.25 }],
            windows: [{ at: -8.5, ori: 3, offset: -0.25 }],
        },
        {
            family: "brick_wall_ext",
            from: [14.5, -12.5],
            to: [14.5, 12.5],
            windows: [{ at: -9, ori: 2, offset: 0.25 }, { at: 3, ori: 2, offset: 0.25 }],
        },
        { family: "house_wall_int", from: [-0.5, 7.5], to: [-0.5, 12.5] },
        { family: "house_wall_int", from: [-14, 3], to: [0, 3] },
        { family: "house_wall_int", from: [-14, -2], to: [-3, -2] },
        { family: "house_wall_int", from: [10, 1], to: [14, 1] },
        { family: "house_wall_int", from: [10, -7], to: [14, -7] },
    ],
    objs: [
        { type: "house_door_01", pos: [-0.5, 3.5] },
        { type: "house_door_01", pos: [-3.5, -1.5] },
        { type: "house_column_1", pos: [4, -3] },
        { type: pick({ toilet_01: 5, toilet_02: 1 }), pos: [-11.75, 0.5], ori: 1 },
        { type: "stand_01", pos: [-12.5, 11], slot: "stand_01" },
        { type: pick({ drawers_01: 7, drawers_02: 1 }), pos: [-3.75, 11] },
        { type: pick({ bookshelf_01: 7, bookshelf_02: 1 }), pos: [13, -3], ori: 3 },
        { type: "table_03", pos: [-8.5, -6] },
        { type: "oven_01", pos: [-12.25, -11], ori: 2 },
        { type: "refrigerator_01", pos: [-4.5, -11], ori: 2 },
        { type: "bush_02", pos: [2, 10.5], ignoreMapSpawnReplacement: true, slot: "bush_02" },
        { type: "", pos: [-4.5, -15.5], scale: 0.9, slot: "cache_pumpkin_02" },
        { type: "", pos: [5.75, 15.5], ori: 2, scale: 0.9, slot: "cache_pumpkin_02" },
        { type: "loot_tier_1", pos: [0, -4.5] },
        { type: "", pos: [4.25, 8.5], slot: "loot_tier_surviv" },
        { type: "", pos: [3.75, 8.5], slot: "loot_tier_surviv" },
        { type: "", pos: [4, 8.25], slot: "loot_tier_surviv" },
        { type: "grill_01", pos: [6, -15.25] },
    ],
    art: {
        floor: [
            { sprite: "map-building-house-floor-02.img", pos: [0, 0], scale: 0.5 },
            { sprite: "map-building-porch-01.img", pos: [10, 14.5], scale: 0.5, rot: 0 },
            { sprite: "map-building-porch-01.img", pos: [0, -14.5], scale: 0.5, rot: 2 },
            { sprite: "map-building-porch-01.img", pos: [2.6, -14.5], scale: 0.5, rot: 2 },
            { sprite: "map-building-porch-01.img", pos: [5.2, -14.5], scale: 0.5, rot: 2 },
            { sprite: "map-building-porch-01.img", pos: [7.8, -14.5], scale: 0.5, rot: 2 },
            { sprite: "map-building-porch-01.img", pos: [0, -16.25], scale: 0.5, rot: 2 },
            { sprite: "map-building-porch-01.img", pos: [2.6, -16.25], scale: 0.5, rot: 2 },
            { sprite: "map-building-porch-01.img", pos: [5.2, -16.25], scale: 0.5, rot: 2 },
            { sprite: "map-building-porch-01.img", pos: [7.8, -16.25], scale: 0.5, rot: 2 },
        ],
        ceiling: [
            { sprite: "map-building-house-ceiling.img", scale: 0.667, tint: 0xcfcfcf, rot: 2 },
        ],
    },
    ceiling: { vision: { dist: 5.5, width: 2.75, linger: 0.5, fadeRate: 6 } },
}, {
    house_red_02: {},
    house_red_02h: { slots: { "cache_pumpkin_02": "cache_pumpkin_02" } },
    house_red_02x: {
        slots: { "stand_01": "", "bush_02": "", "loot_tier_surviv": pick({ loot_tier_surviv: 1 }) },
        objs: [{ type: "tree_interior_11", pos: [4, 8.5], ignoreMapSpawnReplacement: true }],
        ceilingImgs: [{ sprite: "map-snow-02.img", pos: [3.5, 6], scale: 0.5, rot: 2 }, {
            sprite: "map-snow-01.img",
            pos: [-4.5, -8],
            scale: 0.5,
            rot: 3,
        }],
    },
});
