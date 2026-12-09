import { defineBuilding, pick } from "../layout.ts";
import { defineStructure } from "../structure.ts";

export const BunkerHydra01 = defineBuilding({
    zIdx: 0,
    map: { display: true },
    mapShapes: [
        { rect: [14, -2, 26.5, 9], color: 0x2c2c2c },
        { rect: [25.5, -5.75, 39, 12.75], color: 0x3a3a3a },
    ],
    rooms: [
        { rect: [14, -2, 26.5, 9], surface: "tile", zoom: false },
        { rect: [25.5, -5.75, 39, 12.75], surface: "tile", zoom: false },
        { rect: [13, 1.5, 19.5, 5.5], surface: "container", zoom: false },
        { rect: [-18.5, -94, -14.5, -87.5], surface: "container", zoom: false },
        { rect: [38, -53.75, 42, -47.25], surface: "container", zoom: false },
    ],
    zoom: { outMargin: null },
    zoomRegions: [
        { in: [13, -2, 25.5, 9] },
        { in: [25.5, -5.75, 39, 12.75] },
    ],
    walls: [
        { family: "concrete_wall_ext", from: [12.25, 9.5], to: [25.25, 9.5] },
        { family: "concrete_wall_ext", from: [12.25, -2.5], to: [25.25, -2.5] },
        { family: "concrete_wall_ext", from: [12.75, -2], to: [12.75, 9] },
        { family: "concrete_wall_ext", from: [25.75, -5.5], to: [25.75, 12.5], gaps: [[1.5, 5.5]] },
        { family: "concrete_wall_ext", from: [25.25, 12.5], to: [39.25, 12.5], gaps: [[27.25, 31.25]] },
        { family: "concrete_wall_ext", from: [25.25, -5.5], to: [39.25, -5.5], gaps: [[27.25, 31.25]] },
        { family: "concrete_wall_ext", from: [38.75, -5], to: [38.75, 12] },
        { family: "police_wall_int", from: [32.75, 5], to: [32.75, 12] },
        { family: "police_wall_int", from: [32.25, 4.5], to: [34.25, 4.5] },
        { family: "metal_wall_ext_short", from: [13, 0.5], to: [13, 6.5] },
        { family: "metal_wall_ext_short", from: [13.5, 6], to: [20.5, 6] },
        { family: "metal_wall_ext_short", from: [13.5, 1], to: [20.5, 1] },
        { family: "metal_wall_ext_short", from: [-19.5, -87.75], to: [-13.5, -87.75] },
        { family: "metal_wall_ext_short", from: [-19, -94.5], to: [-19, -87.5] },
        { family: "metal_wall_ext_short", from: [-14, -94.5], to: [-14, -87.5] },
        { family: "metal_wall_ext_short", from: [37, -53.25], to: [43, -53.25] },
        { family: "metal_wall_ext_short", from: [37.5, -53.5], to: [37.5, -46.5] },
        { family: "metal_wall_ext_short", from: [42.5, -53.5], to: [42.5, -46.5] },
    ],
    objs: [
        { type: "house_door_01", pos: [38.25, 4.5], ori: 1 },
        { type: pick({ toilet_03: 5, toilet_04: 1 }), pos: [35.75, 10.5] },
        { type: "crate_08", pos: [35.75, -2.5] },
        { type: "decal_vent_01", pos: [-1.5, 8] },
        { type: "decal_vent_02", pos: [8, -0.5] },
        { type: "decal_vent_01", pos: [-15.15, -79.55] },
        { type: "decal_vent_02", pos: [40, -60.5] },
        { type: "tree_01", pos: [-11.5, -92], scale: 1.05 },
        { type: "tree_01", pos: [-21.5, -92.5], scale: 1.1 },
        { type: "tree_01", pos: [-17.5, -83.25] },
        { type: "tree_01", pos: [45, -50], scale: 1.05 },
        { type: "tree_01", pos: [35, -50.5], scale: 1.1 },
        { type: "tree_01", pos: [38.75, -42.25] },
        { type: "decal_hydra_01", pos: [3.5, -48.5], inheritOri: false },
    ],
    art: {
        floor: [
            { sprite: "map-bunker-hydra-floor-01.img", pos: [25.75, 3.5], scale: 0.5 },
            { sprite: "map-bunker-generic-floor-01.img", pos: [-16.5, -90], scale: 0.5, rot: 2 },
            { sprite: "map-bunker-generic-floor-01.img", pos: [40, -51], scale: 0.5 },
        ],
        ceiling: [
            { sprite: "map-bunker-hydra-ceiling-01.img", pos: [25.75, 3.5], scale: 1 },
        ],
    },
    ceiling: { vision: { dist: 5, width: 2.75, linger: 0.5, fadeRate: 6 } },
}, {
    bunker_hydra_01: {},
});

export const BunkerHydraSublevel01 = defineBuilding({
    zIdx: 1,
    map: { display: false, color: 0x665a4e, scale: 1 },
    rooms: [
        { rect: [-6, -6, 13, 12], surface: "bunker", zoom: false },
        { rect: [-18.5, -87.5, -12.5, -71.5], surface: "tile", zoom: false },
        { rect: [31, -70, 50, -54], surface: "tile", zoom: false },
    ],
    zoom: { outMargin: null },
    zoomRegions: [
        { in: [-6.5, -7.75, 13.5, 12.25] },
        { in: [-20.5, -87.5, -9.5, -66.5] },
        { in: [26.5, -70, 49.5, -54] },
    ],
    walls: [
        { family: "concrete_wall_ext", from: [20, 0.5], to: [20, 6.5] },
        { family: "metal_wall_ext_thicker", from: [12.5, 7], to: [20.5, 7] },
        { family: "metal_wall_ext_thicker", from: [12.5, 0], to: [20.5, 0] },
        { family: "metal_wall_ext_thicker", from: [14, -8.5], to: [14, -1.5] },
        { family: "metal_wall_ext_thicker", from: [14, 8.5], to: [14, 15.5] },
        { family: "metal_wall_ext_thicker", from: [-8.5, 13.5], to: [12.5, 13.5] },
        { family: "metal_wall_ext_thicker", from: [-7, -8], to: [-7, 13] },
        { family: "metal_wall_ext_thicker", from: [-5.5, -6.5], to: [-0.5, -6.5] },
        { family: "metal_wall_ext_thicker", from: [7.5, -6.5], to: [12.5, -6.5] },
        { family: "metal_wall_ext_thicker", from: [-20, -94.5], to: [-20, -71.5] },
        { family: "metal_wall_ext_thicker", from: [-11, -88.5], to: [-11, -69.5] },
        { family: "metal_wall_ext_thicker", from: [-13, -94.5], to: [-13, -86.5] },
        { family: "concrete_wall_ext", from: [-19.5, -94], to: [-13.5, -94] },
        { family: "concrete_wall_ext", from: [37, -47], to: [43, -47] },
        { family: "metal_wall_ext_thicker", from: [36.5, -54.5], to: [36.5, -46.5] },
        { family: "metal_wall_ext_thicker", from: [43.5, -54.5], to: [43.5, -46.5] },
        { family: "metal_wall_ext_thicker", from: [31, -53], to: [35, -53] },
        { family: "metal_wall_ext_thicker", from: [30, -69.5], to: [30, -51.5], gaps: [[-62.5, -58.5]] },
        { family: "metal_wall_ext_thicker", from: [28.5, -71], to: [44.5, -71] },
        { family: "metal_wall_ext_thicker", from: [44.25, -70], to: [52.25, -70] },
        { family: "metal_wall_ext_thicker", from: [50, -68.5], to: [50, -55.5] },
        { family: "metal_wall_ext_thicker", from: [44.25, -54], to: [52.25, -54] },
    ],
    objs: [
        { type: "house_door_02", pos: [13.5, 5.5], ori: 2 },
        { type: "lab_door_01", pos: [-0.5, -7.5], ori: 3 },
        { type: "lab_door_01", pos: [7.5, -7.5], ori: 1 },
        { type: "sandbags_01", pos: [0, 7.25], ori: 1 },
        { type: "crate_01", pos: [10.25, -2.75], scale: 0.9, ignoreMapSpawnReplacement: true },
        { type: "crate_01", pos: [10.25, 9.75], scale: 0.9, ignoreMapSpawnReplacement: true },
        { type: "barrel_01", pos: [-3.5, -3], scale: 0.9 },
        { type: "house_door_02", pos: [-18.5, -87.5], ori: 3 },
        { type: "locker_01", pos: [-12.15, -79], ori: 3, mounted: true },
        { type: "locker_01", pos: [-12.15, -74.5], ori: 3, mounted: true },
        { type: "locker_01", pos: [-12.15, -83.5], ori: 3, mounted: true },
        { type: "house_door_02", pos: [38, -53.5], ori: 3 },
        { type: "crate_08", pos: [34, -67], ori: 2 },
        { type: "locker_01", pos: [46.5, -55.15], mounted: true },
        { type: "locker_01", pos: [48.9, -57.5], ori: 3, mounted: true },
        { type: "locker_01", pos: [48.9, -62], ori: 3, mounted: true },
        { type: "locker_01", pos: [48.9, -66.5], ori: 3, mounted: true },
        { type: "locker_01", pos: [46.5, -68.85], ori: 2, mounted: true },
        { type: "bunker_hydra_compartment_01", pos: [3.5, -18.95] },
        { type: "bunker_hydra_compartment_02", pos: [6, -50] },
        { type: "bunker_hydra_compartment_03", pos: [10.5, -74.95] },
    ],
    art: {
        floor: [
            { sprite: "map-bunker-hydra-chamber-floor-01a.img", pos: [17.5, 3.5], scale: 0.5 },
            { sprite: "map-bunker-hydra-chamber-floor-01b.img", pos: [3.5, 2.5], scale: 0.5 },
            { sprite: "map-bunker-hydra-chamber-floor-02.img", pos: [-15.5, -83], scale: 0.5 },
            { sprite: "map-bunker-hydra-chamber-floor-03.img", pos: [40.5, -58.5], scale: 0.5 },
        ],
        ceiling: [
            { sprite: "map-bunker-hydra-chamber-ceiling-01.img", pos: [7, 2], scale: 1, tint: 0x5f5f5f },
            { sprite: "map-bunker-hydra-chamber-ceiling-02.img", pos: [-13.5, -76.5], scale: 1, tint: 0x5f5f5f },
            { sprite: "map-bunker-hydra-chamber-ceiling-03.img", pos: [38, -62], scale: 1, tint: 0x5f5f5f },
        ],
    },
    ceiling: { vision: { dist: 10, width: 3 } },
}, {
    bunker_hydra_sublevel_01: {},
});

export const BunkerHydraCompartment01 = defineBuilding({
    zIdx: 2,
    map: { display: false, color: 0x665a4e, scale: 1 },
    rooms: [
        { rect: [-9.5, -11, 9.5, 14], surface: "tile", zoom: false },
    ],
    zoom: { outMargin: null },
    zoomRegions: [
        { in: [-10, -8.75, 10, 11.25] },
    ],
    walls: [
        { family: "metal_wall_ext_thicker", from: [-9.75, -5.5], to: [-9.75, 11.5] },
        { family: "metal_wall_ext_thicker", from: [-9, 9.75], to: [-4, 9.75] },
        { family: "metal_wall_ext_thicker", from: [4, 10.5], to: [9, 10.5] },
        { family: "metal_wall_ext_thicker", from: [10.5, -7.5], to: [10.5, 10.5] },
        { family: "metal_wall_ext_thicker", from: [-11, -6.75], to: [-4, -6.75] },
        { family: "metal_wall_ext_thicker", from: [4, -7.5], to: [12, -7.5] },
    ],
    objs: [
        { type: "crate_08", pos: [6.5, 6.5], ori: 2 },
        { type: "sandbags_01", pos: [4.75, 1.5] },
        { type: "lab_door_01", pos: [-4, -8.5], ori: 3 },
        { type: "lab_door_01", pos: [4, -8.5], ori: 1 },
        { type: "locker_01", pos: [-6, 8.4], mounted: true },
        { type: "locker_01", pos: [-8.35, 6], ori: 1, mounted: true },
        { type: "locker_01", pos: [-8.35, 1.5], ori: 1, mounted: true },
        { type: "locker_01", pos: [-8.35, -3], ori: 1, mounted: true },
        { type: "locker_01", pos: [-6, -5.4], ori: 2, mounted: true },
    ],
    art: {
        floor: [
            { sprite: "map-bunker-hydra-compartment-floor-01.img", scale: 0.5 },
        ],
        ceiling: [
            { sprite: "map-bunker-hydra-compartment-ceiling-01.img", pos: [0, 1.25], scale: 1, tint: 0x5f5f5f },
        ],
    },
}, {
    bunker_hydra_compartment_01: {},
});

export const BunkerHydraCompartment02 = defineBuilding({
    zIdx: 0,
    map: { display: false, color: 0x665a4e, scale: 1 },
    rooms: [
        { rect: [-24.5, 12, 19.5, 20], surface: "tile", data: { isBright: true }, zoom: false },
        { rect: [-8.5, 7, 3.5, 12], surface: "tile", zoom: false },
        { rect: [-25, -21.5, 25, 12.5], surface: "tile", zoom: false },
    ],
    zoom: { outMargin: null },
    zoomRegions: [
        { in: [-24.5, -16.5, 20.5, 22.5] },
    ],
    walls: [
        { family: "metal_wall_ext_thicker", from: [-27.5, 21.75], to: [-6.5, 21.75] },
        { family: "metal_wall_ext_thicker", from: [1.5, 21.75], to: [22.5, 21.75] },
        { family: "metal_wall_ext_thicker", from: [-26, -21.5], to: [-26, 20.5] },
        { family: "metal_wall_ext_thicker", from: [21, -8.5], to: [21, 20.5] },
        { family: "metal_wall_ext_thicker", from: [-19, -21.5], to: [-19, -15.5] },
        { family: "metal_wall_ext_thicker", from: [-20.5, -14], to: [-16.5, -14] },
        { family: "metal_wall_ext_thicker", from: [11.5, -14], to: [22.5, -14] },
        { family: "metal_wall_ext_thicker", from: [-15, -17.5], to: [-15, -12.5] },
        { family: "metal_wall_ext_thicker", from: [-13.5, -16], to: [8.5, -16], gaps: [[-4.5, -0.5]] },
        { family: "metal_wall_ext_thicker", from: [10, -17.5], to: [10, -12.5] },
        { family: "metal_wall_ext", from: [-9, 6.5], to: [-9, 10.5] },
        { family: "metal_wall_ext", from: [4, 6.5], to: [4, 10.5] },
    ],
    objs: [
        { type: "metal_wall_column_5x12", pos: [-14.5, 13], ori: 1 },
        { type: "metal_wall_column_5x12", pos: [9.5, 13], ori: 1 },
        { type: "control_panel_03", pos: [-7, 12], ori: 1 },
        { type: "control_panel_03", pos: [2, 12], ori: 3 },
        { type: "lab_window_01", pos: [-7, 7], ori: 1 },
        { type: "lab_window_01", pos: [-4, 7], ori: 1 },
        { type: "lab_window_01", pos: [-1, 7], ori: 1 },
        { type: "lab_window_01", pos: [2, 7], ori: 1 },
        { type: "lab_door_01", pos: [-20.5, 13], ori: 1 },
        { type: "lab_door_01", pos: [15.5, 13], ori: 3 },
        { type: "crate_01", pos: [-17.5, 7.75], ignoreMapSpawnReplacement: true },
        { type: "vat_01", pos: [-12.25, 7.5], ori: 3 },
        { type: "vat_01", pos: [-12, -2.5] },
        { type: "vat_01", pos: [-18, -2.5], ori: 2 },
        { type: "vat_02", pos: [-2.5, 1.5], ori: 2 },
        { type: "power_box_01", pos: [-2.5, -3], ori: 2 },
        { type: "crate_01", pos: [12.5, 7.75], ignoreMapSpawnReplacement: true },
        { type: "vat_01", pos: [7.25, 7.5], ori: 3 },
        { type: "vat_01", pos: [7, -2.5], ori: 2 },
        { type: "vat_01", pos: [13, -2.5] },
        { type: "vat_01", pos: [-10.75, -11.5], ori: 1 },
        { type: "lab_door_01", pos: [-4.5, -16.5], ori: 3 },
        { type: "vat_01", pos: [5.75, -11.5], ori: 1 },
        { type: "fire_ext_01", pos: [1.5, -14.15], ori: 1, mounted: true },
        { type: "lab_door_03", pos: [-20.5, -16.5], ori: 1 },
        { type: "lab_door_02", pos: [20.5, -8.5], ori: 2 },
    ],
    art: {
        floor: [
            { sprite: "map-bunker-hydra-compartment-floor-02.img", pos: [0, 0], scale: 0.5 },
        ],
        ceiling: [
            { sprite: "map-bunker-hydra-compartment-ceiling-02.img", pos: [0, 1], scale: 1, tint: 0x5f5f5f },
        ],
    },
}, {
    bunker_hydra_compartment_02: {},
});

export const BunkerHydraCompartment03 = defineBuilding({
    zIdx: 2,
    map: { display: false, color: 0x665a4e, scale: 1 },
    rooms: [
        { rect: [-9, -6.75, 9, 10.75], surface: "bunker", zoom: false },
    ],
    zoom: { outMargin: null },
    zoomRegions: [
        { in: [-10, -7, 10, 8.5] },
    ],
    walls: [
        { family: "metal_wall_ext_thicker", from: [-10.5, -9.5], to: [-10.5, 7.5] },
        { family: "metal_wall_ext_thicker", from: [-9, -8], to: [9, -8] },
        { family: "metal_wall_ext_thicker", from: [10.5, -10], to: [10.5, 8] },
        { family: "metal_wall_ext_thicker", from: [-5, 6], to: [9, 6] },
    ],
    objs: [
        { type: "crate_01", pos: [-6.5, -1.5], ignoreMapSpawnReplacement: true },
        { type: "crate_01", pos: [-1.75, 2], ignoreMapSpawnReplacement: true },
        { type: "barrel_01", pos: [-2, -2], scale: 0.9 },
        { type: "case_03", pos: [7, -4], ori: 3 },
    ],
    art: {
        floor: [
            { sprite: "map-bunker-hydra-compartment-floor-03.img", pos: [0, -0.5], scale: 0.5 },
        ],
        ceiling: [
            { sprite: "map-bunker-hydra-compartment-ceiling-03.img", pos: [0, 1], scale: 1, tint: 0x5f5f5f },
        ],
    },
}, {
    bunker_hydra_compartment_03: {},
});

export const BunkerStructure02 = defineStructure({
    bounds: [[9.5, -8, 41.5, 15], [-23.5, -97, -9.5, -82], [33.5, -54.5, 46.5, -40], [0.5, -51.5, 6.5, -45.5]],
    layers: [
        { type: "bunker_hydra_01", pos: [0, 0] },
        { type: "bunker_hydra_sublevel_01", pos: [0, 0] },
    ],
    stairs: [
        { rect: [13.799999999999999, 1.5, 19, 5.5], down: "west" },
        { rect: [-18.5, -93.25, -14.5, -88.25], down: "north" },
        { rect: [38, -52.85, 42, -47.85], down: "south" },
    ],
    mask: [[-7.25, -27.2, 14.25, 12.8], [-20, -88.25, -10, -71.25], [27, -70.85, 51, -52.85], [
        -19.99,
        -71.19,
        26.99,
        -27.210000000000004,
    ], [0.5, -82.2, 20.5, -71.2]],
}, {
    bunker_structure_02: {},
});
