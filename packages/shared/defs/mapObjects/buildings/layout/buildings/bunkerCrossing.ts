import { defineBuilding, pick } from "../layout.ts";
import { defineStructure } from "../structure.ts";

export const BunkerCrossingStairs01 = defineBuilding({
    zIdx: 1,
    map: { display: true },
    mapShapes: [
        { rect: [-2, -2.25, 2, 4.25], color: 0x3a3a3a },
    ],
    rooms: [
        { rect: [-2, -2.25, 2, 4.25], surface: "container", zoom: false },
    ],
    zoom: { outMargin: null },
    zoomRegions: [
        { in: [-2, -2.5, 2, 4] },
    ],
    walls: [
        { family: "metal_wall_ext", from: [-3, -2.2], to: [3, -2.2] },
        { family: "metal_wall_ext", from: [-2.5, -2.5], to: [-2.5, 4.5] },
        { family: "metal_wall_ext", from: [2.5, -2.5], to: [2.5, 4.5] },
    ],
    objs: [],
    art: {
        floor: [
            { sprite: "map-bunker-generic-floor-02.img", pos: [0, 0], scale: 0.5 },
        ],
        ceiling: [
            { sprite: "map-bunker-generic-ceiling-01.img", pos: [0, 0], scale: 0.5, rot: 0 },
        ],
    },
}, {
    bunker_crossing_stairs_01: {},
});

export const BunkerCrossingStairs01b = defineBuilding({
    zIdx: 1,
    map: { display: true },
    mapShapes: [
        { rect: [-2, -2.25, 2, 4.25], color: 0x3a3a3a },
    ],
    rooms: [
        { rect: [-2, -2.25, 2, 4.25], surface: "container", zoom: false },
    ],
    zoom: { outMargin: null },
    zoomRegions: [
        { in: [-2, -2.5, 2, 4] },
    ],
    walls: [
        { family: "metal_wall_ext", from: [-3, -2.2], to: [3, -2.2] },
        { family: "metal_wall_ext", from: [-2.5, -2.5], to: [-2.5, 4.5] },
        { family: "metal_wall_ext", from: [2.5, -2.5], to: [2.5, 4.5] },
    ],
    objs: [],
    art: {
        floor: [
            { sprite: "map-bunker-generic-floor-02.img", pos: [0, 0], scale: 0.5 },
        ],
        ceiling: [
            { sprite: "map-bunker-crossing-ceiling-01.img", pos: [0, 0], scale: 0.5, rot: 0 },
        ],
    },
}, {
    bunker_crossing_stairs_01b: {},
});

export const BunkerCrossing01 = defineBuilding({
    zIdx: 0,
    map: { display: true },
    mapShapes: [
        { rect: [-5, -5, 5, 5], color: 0x1e4963 },
    ],
    rooms: [],
    zoom: { outMargin: null },
    walls: [],
    objs: [
        { type: "bunker_crossing_stairs_01b", pos: [34.5, 28.5], ori: 3 },
        { type: "bunker_crossing_stairs_01b", pos: [-36, 20], ori: 2 },
        { type: "bunker_crossing_stairs_01b", pos: [36, -14] },
        { type: "bunker_crossing_stairs_01", pos: [-34.5, -22.5], ori: 1 },
    ],
    art: {
        floor: [
            { sprite: "map-bunker-crossing-floor-01.img", pos: [0, 0], scale: 0.5 },
        ],
        ceiling: [],
    },
}, {
    bunker_crossing_01: {},
});

export const BunkerCrossingSublevel01 = defineBuilding({
    zIdx: 1,
    map: { display: false, color: 0x665a4e, scale: 1 },
    rooms: [
        { rect: [-38, -24.75, 38, 31.25], surface: "tile", zoom: false },
    ],
    zoom: { outMargin: null },
    zoomRegions: [
        { in: [-38.1, 22.5, 32.1, 32.5] },
        { in: [-32.1, -26.5, 38.1, -16.5] },
        { in: [-7, 17.5, -1, 23.5] },
        { in: [1, -17.5, 7, -11.5] },
    ],
    walls: [
        { family: "concrete_wall_ext", from: [38.5, 25.5], to: [38.5, 31.5] },
        { family: "metal_wall_ext_thicker", from: [-9, 32], to: [39, 32] },
        { family: "metal_wall_ext_thicker", from: [4, 25], to: [39, 25] },
        { family: "metal_wall_ext_thicker", from: [2.5, 20.5], to: [2.5, 26.5] },
        { family: "metal_wall_ext_thicker", from: [-0.5, 17.5], to: [-0.5, 23.5] },
        { family: "metal_wall_ext_thicker", from: [-7.5, 17.5], to: [-7.5, 23.5] },
        { family: "metal_wall_ext_thicker", from: [-38, 29], to: [-6, 29] },
        { family: "metal_wall_ext_thicker", from: [-39.5, 15.5], to: [-39.5, 30.5] },
        { family: "concrete_wall_ext", from: [-39, 16], to: [-33, 16] },
        { family: "metal_wall_ext_thicker", from: [-32.5, 15.5], to: [-32.5, 23.5] },
        { family: "metal_wall_ext_thicker", from: [-31, 22], to: [-9, 22] },
        { family: "concrete_wall_ext", from: [-38.5, -25.5], to: [-38.5, -19.5] },
        { family: "metal_wall_ext_thicker", from: [-39, -26], to: [9, -26] },
        { family: "metal_wall_ext_thicker", from: [-39, -19], to: [-4, -19], gaps: [[-24, -20]] },
        { family: "metal_wall_ext_thicker", from: [-2.5, -20.5], to: [-2.5, -14.5] },
        { family: "metal_wall_ext_thicker", from: [0.5, -17.5], to: [0.5, -11.5] },
        { family: "metal_wall_ext_thicker", from: [7.5, -17.5], to: [7.5, -11.5] },
        { family: "metal_wall_ext_thicker", from: [6, -23], to: [38, -23] },
        { family: "metal_wall_ext_thicker", from: [39.5, -24.5], to: [39.5, -9.5] },
        { family: "concrete_wall_ext", from: [33, -10], to: [39, -10] },
        { family: "metal_wall_ext_thicker", from: [32.5, -17.5], to: [32.5, -9.5] },
        { family: "metal_wall_ext_thicker", from: [9, -16], to: [31, -16] },
    ],
    objs: [
        { type: "house_door_02", pos: [32, 30.5], ori: 2 },
        { type: "decal_pipes_05", pos: [13, 28.5] },
        { type: "house_door_02", pos: [-38, 22.5], ori: 3 },
        { type: "barrel_01", pos: [-4.5, 29], scale: 0.8 },
        { type: "house_door_02", pos: [-32, -20.5], ori: 2 },
        { type: "decal_pipes_05", pos: [-12, -22.5], ori: 2 },
        { type: "house_door_02", pos: [38, -16.5], ori: 1 },
        { type: "barrel_01", pos: [4.5, -23], scale: 0.8 },
        { type: "crate_06", pos: [-12.5, -22.25] },
        { type: "crate_06", pos: [-7, -22.75] },
        { type: "bunker_crossing_compartment_01", pos: [1.5, 0] },
    ],
    art: {
        floor: [
            { sprite: "map-bunker-crossing-chamber-floor-01a.img", pos: [-11.44, 27], scale: 0.5, rot: 2 },
            { sprite: "map-bunker-crossing-chamber-floor-01b.img", pos: [-9.38, 18.5], scale: 0.5, rot: 2 },
            { sprite: "map-bunker-crossing-chamber-floor-01c.img", pos: [-36.44, 18.5], scale: 0.5, rot: 2 },
            { sprite: "map-bunker-crossing-chamber-floor-03.img", pos: [28.5, 23.5], scale: 0.5, rot: 2 },
            { sprite: "map-bunker-crossing-chamber-floor-02.img", pos: [-28.5, -17.5], scale: 0.5, rot: 0 },
            { sprite: "map-bunker-crossing-chamber-floor-01a.img", pos: [11.45, -21], scale: 0.5, rot: 0 },
            { sprite: "map-bunker-crossing-chamber-floor-01b.img", pos: [9.39, -12.5], scale: 0.5, rot: 0 },
            { sprite: "map-bunker-crossing-chamber-floor-01c.img", pos: [36.45, -12.5], scale: 0.5, rot: 0 },
        ],
        ceiling: [
            { sprite: "map-bunker-crossing-chamber-ceiling-01.img", pos: [-3.5, 24], scale: 1, tint: 0x5f5f5f },
            { sprite: "map-bunker-crossing-chamber-ceiling-01.img", pos: [3.5, -18], scale: 1, tint: 0x5f5f5f, rot: 2 },
        ],
    },
    ceiling: { vision: { dist: 7, width: 3 } },
}, {
    bunker_crossing_sublevel_01: {},
});

export const BunkerCrossingBathroom = defineBuilding({
    zIdx: 2,
    map: { display: false, color: 0x665a4e, scale: 1 },
    rooms: [
        { rect: [0, 0, 0, 0], surface: "water", zoom: false },
    ],
    zoom: { outMargin: null },
    zoomRegions: [
        { in: [-3.75, -2, 3.75, 2] },
    ],
    walls: [],
    objs: [
        { type: pick({ toilet_03: 5, toilet_04: 1 }), pos: [2, 0], ori: 3 },
    ],
    art: {
        floor: [
            { sprite: "", scale: 0.5, tint: 0x5f5f5f },
        ],
        ceiling: [
            { sprite: "map-building-crossing-bathroom-ceiling.img", scale: 0.5, tint: 0x5f5f5f },
        ],
    },
}, {
    bunker_crossing_bathroom: {},
});

export const BunkerCrossingCompartment01 = defineBuilding({
    zIdx: 2,
    map: { display: false, color: 0x665a4e, scale: 1 },
    rooms: [
        { rect: [-18, -14.5, 16, 20.5], surface: "water", zoom: false },
    ],
    zoom: { outMargin: null },
    zoomRegions: [
        { in: [-18, -11.5, 26, 17.5] },
        { in: [-26.5, -20, -17.5, -2] },
    ],
    walls: [
        { family: "metal_wall_ext_thicker", from: [-20.5, 16], to: [14.5, 16], gaps: [[-7.5, -3.5]] },
        { family: "metal_wall_ext_thicker", from: [16, -11.5], to: [16, -0.5] },
        { family: "metal_wall_ext_thicker", from: [16, 9.5], to: [16, 17.5] },
        { family: "metal_wall_ext_thicker", from: [14.5, 8], to: [29.5, 8] },
        { family: "metal_wall_ext_thicker", from: [27, 2.5], to: [27, 6.5] },
        { family: "metal_wall_ext_thicker", from: [14.5, 1], to: [29.5, 1] },
        { family: "metal_wall_ext_thicker", from: [-18.5, -10], to: [14.5, -10], gaps: [[0.5, 4.5]] },
        { family: "metal_wall_ext_thicker", from: [-21.5, -8], to: [-17.5, -8] },
        { family: "metal_wall_ext_thicker", from: [-20, -19.5], to: [-20, -9.5] },
        { family: "metal_wall_ext_thicker", from: [-27, -19.5], to: [-27, -2.5] },
        { family: "metal_wall_ext_thicker", from: [-28.5, -1], to: [-17.5, -1] },
        { family: "metal_wall_ext_thicker", from: [-19, 0.5], to: [-19, 14.5] },
    ],
    objs: [
        { type: "lab_door_01", pos: [-7.5, 17.5], ori: 3 },
        { type: "lab_door_01", pos: [17.5, 6.5], ori: 2 },
        { type: "bunker_crossing_bathroom", pos: [22, 4.5] },
        { type: "lab_door_01", pos: [4.5, -11.5], ori: 1 },
        { type: "control_panel_04", pos: [-15.25, 8.5], ori: 1 },
        { type: "control_panel_03", pos: [-15.5, 12.75], ori: 1 },
        { type: "control_panel_03", pos: [-15.5, 4.25], ori: 1 },
        { type: "barrel_01", pos: [-5, 10.25], scale: 0.8 },
        { type: "barrel_01", pos: [-3.25, 12.5], scale: 0.8 },
        { type: "locker_01", pos: [1.15, 14.85], mounted: true },
        { type: "locker_03", pos: [4.5, 14.85], mounted: true },
        { type: "bookshelf_01", pos: [10.5, 13] },
        { type: "bed_sm_01", pos: [10.5, 10], ori: 3 },
        { type: "crate_01", pos: [-5, -6.25], scale: 0.8, ignoreMapSpawnReplacement: true },
        { type: "barrel_01", pos: [-3, -2.5], scale: 0.9 },
        { type: "vending_01", pos: [-1.25, -6.5], ori: 2 },
        { type: "fire_ext_01", pos: [14, -0.5], ori: 2, mounted: true },
        { type: "refrigerator_01", pos: [8.25, -6.5], ori: 2 },
        { type: "oven_01", pos: [12.25, -6.5], ori: 2 },
        { type: "crossing_door_01", pos: [-17.85, -2.5], ori: 2 },
        { type: "couch_01", pos: [-12, 0] },
        { type: "screen_01", pos: [-12, -7.5] },
        { type: "crate_01", pos: [-23.5, -4.5], scale: 0.8, ignoreMapSpawnReplacement: true },
        { type: "loot_tier_woodaxe", pos: [-23.5, -8.5], scale: 0.8 },
        { type: "crate_01", pos: [-23.5, -14], scale: 0.8, ignoreMapSpawnReplacement: true },
        { type: "crossing_door_01", pos: [-21.5, -20.15], ori: 1 },
    ],
    art: {
        floor: [
            { sprite: "map-bunker-crossing-compartment-floor-02.img", pos: [-22.5, -10], scale: 0.5 },
            { sprite: "map-bunker-crossing-compartment-floor-01.img", pos: [4, 3], scale: 0.5 },
        ],
        ceiling: [
            {
                sprite: "map-bunker-crossing-compartment-ceiling-01a.img",
                pos: [-22.475, -11],
                scale: 1,
                tint: 0x5f5f5f,
            },
            { sprite: "map-bunker-crossing-compartment-ceiling-01b.img", pos: [3.975, 3], scale: 1, tint: 0x5f5f5f },
        ],
    },
    ceiling: { vision: { dist: 7, width: 3 } },
    emitters: [
        { type: "bunker_bubbles_02", rot: 0, scale: 0.5, layer: 0, pos: [-1.5, 0] },
    ],
}, {
    bunker_crossing_compartment_01: {},
});

export const BunkerStructure05 = defineStructure({
    terrain: { grass: true, beach: false, bridge: { nearbyWidthMult: 1.2 }, spawnPriority: 100 },
    bounds: [[29.5, 22.5, 41.5, 34.5], [-42, 13, -30, 25], [30, -19, 42, -7], [-41.5, -28.5, -29.5, -16.5], [
        -6,
        -6,
        6,
        6,
    ]],
    layers: [
        { type: "bunker_crossing_01", pos: [0, 0] },
        { type: "bunker_crossing_sublevel_01", pos: [0, 0] },
    ],
    stairs: [
        { rect: [33, 26.5, 38.2, 30.5], down: "west" },
        { rect: [-38, 16.4, -34, 21.6], down: "north" },
        { rect: [34, -15.6, 38, -10.4], down: "south" },
        { rect: [-38.1, -24.5, -32.9, -20.5], down: "east" },
    ],
    mask: [[-40.2, 22, 32.8, 32], [-32.8, -26, 40.2, -16], [-30, -15.95, 30, 21.95]],
    bridge: {
        land: [[30.5, 23.5, 40.5, 33.5], [-41, 14, -31, 24], [31, -18, 41, -8], [-40.5, -27.5, -30.5, -17.5]],
        water: [[-5, -5, 5, 5]],
    },
}, {
    bunker_structure_05: {},
});
