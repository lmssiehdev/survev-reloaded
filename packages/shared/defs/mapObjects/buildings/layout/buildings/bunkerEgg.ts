import { defineBuilding } from "../layout.ts";
import { defineStructure } from "../structure.ts";

export const BunkerEgg01 = defineBuilding({
    zIdx: 2,
    map: { display: false, color: 0x665a4e, scale: 1 },
    rooms: [
        { rect: [-2, 4.5, 2, 11], surface: "container", zoom: false },
    ],
    zoom: { outMargin: null },
    walls: [
        { family: "metal_wall_ext_short", from: [-3, 5.3], to: [3, 5.3] },
        { family: "metal_wall_ext_short", from: [-2.5, 5], to: [-2.5, 12] },
        { family: "metal_wall_ext_short", from: [2.5, 5], to: [2.5, 12] },
    ],
    objs: [
        { type: "tree_01", pos: [5, 8], scale: 1.05 },
        { type: "tree_01", pos: [-5, 7.5], scale: 1.1 },
        { type: "tree_01", pos: [-1.25, 15.75] },
        { type: "decal_vent_01", pos: [-5, 0] },
        { type: "stone_01", pos: [-5.75, -1.5], inheritOri: false },
        { type: "decal_vent_02", pos: [4.5, -8.5] },
        { type: "bush_01", pos: [5.75, -6.75] },
    ],
    art: {
        floor: [
            { sprite: "map-bunker-generic-floor-01.img", pos: [0, 7.5], scale: 0.5 },
        ],
        ceiling: [],
    },
    ceiling: { vision: { dist: 5, width: 2.75, linger: 0.5, fadeRate: 6 } },
}, {
    bunker_egg_01: {},
});

export const BunkerEggSublevel01 = defineBuilding({
    zIdx: 0,
    map: { display: false, color: 0x665a4e, scale: 1 },
    rooms: [
        { rect: [-10, -13.5, 10, 4.5], surface: "bunker" },
    ],
    zoom: { outMargin: null },
    walls: [
        { family: "concrete_wall_ext", from: [-3, 11.5], to: [3, 11.5] },
        { family: "metal_wall_ext_thicker", from: [-3.5, 4], to: [-3.5, 12] },
        { family: "metal_wall_ext_thicker", from: [3.5, 4], to: [3.5, 12] },
        { family: "metal_wall_ext_thicker", from: [-9, 5.5], to: [-5, 5.5] },
        { family: "metal_wall_ext_thicker", from: [5, 5.5], to: [9, 5.5] },
        { family: "metal_wall_ext_thicker", from: [-10.5, -13], to: [-10.5, 7] },
        { family: "metal_wall_ext_thicker", from: [10.5, -13], to: [10.5, 7] },
        { family: "metal_wall_ext_thicker", from: [-12, -14.5], to: [12, -14.5] },
    ],
    objs: [
        { type: "house_door_02", pos: [-2, 5], ori: 3 },
        { type: "crate_07", pos: [0, -4.5], inheritOri: false },
        { type: "barrel_01", pos: [-7, -11], scale: 0.9 },
    ],
    art: {
        floor: [
            { sprite: "map-bunker-egg-chamber-floor-01a.img", pos: [-0.15, -4.6], scale: 0.5 },
            { sprite: "map-bunker-egg-chamber-floor-01b.img", pos: [0, 9.24], scale: 0.5 },
        ],
        ceiling: [
            { sprite: "map-bunker-egg-chamber-ceiling-01.img", scale: 1 },
        ],
    },
    ceiling: { vision: { dist: 5, width: 3 } },
}, {
    bunker_egg_sublevel_01: {},
});

export const BunkerEggSublevel02 = defineBuilding({
    zIdx: 0,
    map: { display: false, color: 0x665a4e, scale: 1 },
    rooms: [
        { rect: [-10, -13.5, 10, 4.5], surface: "bunker" },
    ],
    zoom: { outMargin: null },
    walls: [
        { family: "concrete_wall_ext", from: [-3, 11.5], to: [3, 11.5] },
        { family: "metal_wall_ext_thicker", from: [-3.5, 4], to: [-3.5, 12] },
        { family: "metal_wall_ext_thicker", from: [3.5, 4], to: [3.5, 12] },
        { family: "metal_wall_ext_thicker", from: [-9, 5.5], to: [-5, 5.5] },
        { family: "metal_wall_ext_thicker", from: [5, 5.5], to: [9, 5.5] },
        { family: "metal_wall_ext_thicker", from: [-10.5, -13], to: [-10.5, 7] },
        { family: "metal_wall_ext_thicker", from: [10.5, -13], to: [10.5, 7] },
        { family: "metal_wall_ext_thicker", from: [-12, -14.5], to: [12, -14.5] },
    ],
    objs: [
        { type: "house_door_02", pos: [-2, 5], ori: 3 },
        { type: "crate_07b", pos: [0, -4.5], inheritOri: false, slot: "crate_07b" },
        { type: "barrel_01", pos: [-7, -11], scale: 0.9 },
    ],
    art: {
        floor: [
            { sprite: "map-bunker-egg-chamber-floor-01a.img", pos: [-0.15, -4.6], scale: 0.5 },
            { sprite: "map-bunker-egg-chamber-floor-01b.img", pos: [0, 9.25], scale: 0.5 },
        ],
        ceiling: [
            { sprite: "map-bunker-egg-chamber-ceiling-01.img", scale: 1 },
        ],
    },
    ceiling: { vision: { dist: 5, width: 3 } },
}, {
    bunker_egg_sublevel_02: {},
    bunker_egg_sublevel_01sv: { slots: { "crate_07b": "crate_07sv" } },
});

export const BunkerStructure01 = defineStructure({
    bounds: [[-7.5, -7.5, 7.5, 17.5]],
    layers: [
        { type: "bunker_egg_01", pos: [0, 0] },
        { type: "bunker_egg_sublevel_01", pos: [0, 0] },
    ],
    stairs: [
        { rect: [-2, 5.800000000000001, 2, 11], down: "south" },
    ],
    mask: [[-10, -13.2, 10, 5.8]],
}, {
    bunker_structure_01: {},
    bunker_structure_01b: { swap: { bunker_egg_sublevel_01: "bunker_egg_sublevel_02" } },
    bunker_structure_01sv: { swap: { bunker_egg_sublevel_01: "bunker_egg_sublevel_01sv" } },
});
