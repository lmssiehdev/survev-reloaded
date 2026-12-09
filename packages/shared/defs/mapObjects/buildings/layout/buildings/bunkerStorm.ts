import { defineBuilding, pick } from "../layout.ts";
import { defineStructure } from "../structure.ts";

export const BunkerStorm01 = defineBuilding({
    zIdx: 0,
    map: { display: true },
    mapShapes: [
        { rect: [-3.6, 4.2, 3.6, 15.8], color: 0x665a4e },
    ],
    rooms: [
        { rect: [-2, 4.5, 2, 11], surface: "container", zoom: false },
        { rect: [-3.75, 11, 3.75, 16], surface: "shack", zoom: false },
        { rect: [3.75, 11.5, 6.25, 16], surface: "asphalt", zoom: false },
    ],
    zoom: { outMargin: null },
    zoomRegions: [
        { in: [-3.5, 4.4, 3.5, 15.6], out: [-3.8, 4.1, 3.8, 15.9] },
    ],
    walls: [
        { family: "metal_wall_ext_short", from: [-3, 5.3], to: [3, 5.3] },
        { family: "metal_wall_ext_short", from: [-2.5, 5], to: [-2.5, 12] },
        { family: "metal_wall_ext_short", from: [2.5, 5], to: [2.5, 12] },
    ],
    objs: [
        { type: "shack_wall_bot", pos: [3.39, 8.6], ori: 1 },
        { type: "shack_wall_side_left", pos: [0.3, 4.52], ori: 1 },
        { type: "shack_wall_top", pos: [-3.39, 9.73], ori: 1 },
        { type: "shack_wall_side_right", pos: [0, 15.58], ori: 1 },
        { type: "crate_01", pos: [-2, 17.9], scale: 0.8, inheritOri: false },
        { type: "barrel_01", pos: [1.45, 17.7], scale: 0.85 },
        { type: "decal_vent_01", pos: [-5, 0] },
        { type: "decal_vent_02", pos: [4.5, -8.5] },
        { type: "stone_01", pos: [-4.25, -1.5], inheritOri: false },
        { type: "bush_01", pos: [3.75, -6.75] },
    ],
    art: {
        floor: [
            { sprite: "map-bunker-storm-floor-02.img", pos: [1.25, 10], scale: 0.5 },
        ],
        ceiling: [
            { sprite: "map-building-shack-ceiling-01.img", pos: [-1, 10], scale: 0.667, rot: 1 },
        ],
    },
    ceiling: {
        vision: { dist: 5, width: 2.75, linger: 0.5, fadeRate: 6 },
        destroy: { wallCount: 2, particle: "shackBreak", particleCount: 25, residue: "none" },
    },
}, {
    bunker_storm_01: {},
});

export const BunkerStormSublevel01 = defineBuilding({
    zIdx: 1,
    map: { display: false, color: 0x665a4e, scale: 1 },
    rooms: [
        { rect: [-9.5, -13.4, 11.5, 4.6], surface: "bunker", zoom: false },
        { rect: [11.5, -13.5, 26.5, 2.5], surface: "tile", zoom: false },
    ],
    zoom: { outMargin: null },
    zoomRegions: [
        { in: [-9.5, -14, 26.5, 5] },
    ],
    walls: [
        { family: "concrete_wall_ext", from: [-3, 11.5], to: [3, 11.5] },
        { family: "metal_wall_ext_thicker", from: [-3.5, 4], to: [-3.5, 12] },
        { family: "metal_wall_ext_thicker", from: [3.5, 4], to: [3.5, 12] },
        { family: "metal_wall_ext_thicker", from: [-9, 5.5], to: [-5, 5.5] },
        { family: "metal_wall_ext_thicker", from: [5, 5.5], to: [9, 5.5] },
        { family: "metal_wall_ext_thicker", from: [-10.5, -13], to: [-10.5, 7] },
        { family: "metal_wall_ext_thicker", from: [-12, -14.5], to: [29, -14.5], gaps: [[9, 14]] },
        { family: "metal_wall_ext_thicker", from: [10.5, -16], to: [10.5, 7], gaps: [[-6, -2]] },
        { family: "metal_wall_ext_thicker", from: [12.5, -16], to: [12.5, 2], gaps: [[-6, -2]] },
        { family: "metal_wall_ext_thicker", from: [27.5, -13], to: [27.5, 2] },
        { family: "metal_wall_ext_thicker", from: [12, 3.5], to: [29, 3.5] },
    ],
    objs: [
        { type: "house_door_02", pos: [-2, 5], ori: 3 },
        { type: "crate_01", pos: [-6.5, 1.5], ignoreMapSpawnReplacement: true },
        { type: "crate_04", pos: [6, -1] },
        { type: "crate_04", pos: [3.9, -6.4] },
        { type: "control_panel_03", pos: [16, -11.5], ori: 2 },
        { type: "control_panel_02", pos: [20, -11.25], ori: 2 },
        { type: "control_panel_03", pos: [24, -11.5], ori: 2 },
        { type: "crate_08", pos: [23.5, -0.5] },
        { type: pick({ case_03: 1, chest_02: 9 }), pos: [16.5, 0.25] },
        { type: "lab_door_01", pos: [11.5, -2], ori: 2 },
        { type: "barrel_01", pos: [-7, -11], scale: 0.9 },
    ],
    art: {
        floor: [
            { sprite: "map-bunker-storm-chamber-floor-01a.img", pos: [8.5, -4.5], scale: 0.5 },
            { sprite: "map-bunker-storm-chamber-floor-01b.img", pos: [0, 9.25], scale: 0.5 },
        ],
        ceiling: [
            { sprite: "map-bunker-storm-chamber-ceiling-01.img", pos: [8.5, -1], scale: 1 },
        ],
    },
    ceiling: { vision: { dist: 5, width: 3 } },
}, {
    bunker_storm_sublevel_01: {},
});

export const BunkerStructure03 = defineStructure({
    bounds: [[-7, -10.5, 7, 22.5]],
    layers: [
        { type: "bunker_storm_01", pos: [0, 0] },
        { type: "bunker_storm_sublevel_01", pos: [0, 0] },
    ],
    stairs: [
        { rect: [-2, 5.800000000000001, 2, 11], down: "south" },
    ],
    mask: [[-9.5, -13.2, 26.5, 5.8]],
}, {
    bunker_structure_03: {},
});
