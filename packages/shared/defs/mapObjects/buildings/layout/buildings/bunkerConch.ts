import { defineBuilding } from "../layout.ts";
import { defineStructure } from "../structure.ts";

export const BunkerConch01 = defineBuilding({
    zIdx: 0,
    map: { display: true },
    mapShapes: [
        { rect: [14.5, 0.8500000000000001, 25.5, 5.85], color: 0x29414e },
        { rect: [41, -35.05, 52, -30.049999999999997], color: 0x29414e },
    ],
    rooms: [
        { rect: [13, 1.5, 19.5, 5.5], surface: "container", zoom: false },
        { rect: [41, -34.5, 47.5, -30.5], surface: "container", zoom: false },
        { rect: [14, 0.8500000000000001, 30, 5.85], surface: "container", zoom: false },
        { rect: [42.5, -35.05, 58.5, -30.049999999999997], surface: "container", zoom: false },
    ],
    zoom: { outMargin: null },
    zoomRegions: [
        { in: [13.5, 0.8500000000000001, 24.5, 5.85], out: [14, 0.8500000000000001, 30, 5.85] },
        { in: [42, -35.05, 53, -30.049999999999997], out: [42.5, -35.05, 58.5, -30.049999999999997] },
    ],
    walls: [],
    objs: [
        { type: "container_wall_top", pos: [13.7, 3.35], ori: 1 },
        { type: "container_wall_side", pos: [19.6, 5.7], ori: 1 },
        { type: "container_wall_side", pos: [19.6, 1], ori: 1 },
        { type: "barrel_01", pos: [24, 9] },
        { type: "crate_01", pos: [18, -2], ignoreMapSpawnReplacement: true },
        { type: "container_wall_top", pos: [41.7, -32.55], ori: 1 },
        { type: "container_wall_side", pos: [47.6, -34.9], ori: 1 },
        { type: "container_wall_side", pos: [47.6, -30.2], ori: 1 },
        { type: "crate_01", pos: [47, -27], ignoreMapSpawnReplacement: true },
        { type: "barrel_01", pos: [40, -37] },
        { type: "decal_vent_03", pos: [-2, -13.5] },
    ],
    art: {
        floor: [
            { sprite: "map-bunker-conch-floor-01.img", pos: [20.75, 3.45], scale: 0.5 },
            { sprite: "map-bunker-conch-floor-01.img", pos: [48.75, -32.45], scale: 0.5 },
        ],
        ceiling: [
            { sprite: "map-bunker-conch-ceiling-01.img", pos: [19.25, 3.35], scale: 0.5 },
            { sprite: "map-bunker-conch-ceiling-01.img", pos: [47.25, -32.55], scale: 0.5 },
        ],
    },
    ceiling: { vision: {} },
}, {
    bunker_conch_01: {},
});

export const BunkerConchSublevel01 = defineBuilding({
    zIdx: 1,
    map: { display: false, color: 0x665a4e, scale: 1 },
    rooms: [
        { rect: [-11.5, 0.5, 13.5, 7.5], surface: "tile", zoom: false },
        { rect: [14.5, -34.5, 41.5, -25.5], surface: "tile", zoom: false },
    ],
    zoom: { outMargin: null },
    zoomRegions: [
        { in: [-11.5, -1.5, 13.5, 8.5] },
        { in: [11.5, -34.5, 42, -25.5] },
    ],
    walls: [
        { family: "concrete_wall_ext", from: [20, 0.5], to: [20, 6.5] },
        { family: "metal_wall_ext_thicker", from: [12.5, 6.7], to: [20.5, 6.7] },
        { family: "metal_wall_ext_thicker", from: [-7.5, 0], to: [21.5, 0] },
        { family: "metal_wall_ext_thicker", from: [-2.5, 9], to: [13.5, 9] },
        { family: "metal_wall_ext_thicker", from: [-11.5, 7], to: [-2.5, 7] },
        { family: "metal_wall_ext_thicker", from: [-13, -1.5], to: [-13, 8.5] },
        { family: "concrete_wall_ext", from: [48, -35.4], to: [48, -29.4] },
        { family: "metal_wall_ext_thicker", from: [28.5, -35.9], to: [48.5, -35.9] },
        { family: "metal_wall_ext_thicker", from: [35.5, -29.2], to: [48.5, -29.2] },
        { family: "metal_wall_ext_thicker", from: [34, -30.7], to: [34, -22.7] },
        { family: "metal_wall_ext_thicker", from: [27, -37.4], to: [27, -29.4] },
        { family: "metal_wall_ext_thicker", from: [14.5, -30.9], to: [25.5, -30.9] },
        { family: "metal_wall_ext_thicker", from: [14.5, -23.9], to: [32.5, -23.9] },
    ],
    objs: [
        { type: "house_door_02", pos: [13.5, 1.35] },
        { type: "locker_01", pos: [9.5, 7.85], mounted: true },
        { type: "locker_01", pos: [5, 7.85], mounted: true },
        { type: "locker_01", pos: [0.5, 7.85], mounted: true },
        { type: "decal_pipes_01", pos: [-4.5, 5], ori: 2 },
        { type: "house_door_02", pos: [41.5, -34.55] },
        { type: "decal_pipes_04", pos: [22, -29.9], ori: 2 },
        { type: "loot_tier_2", pos: [31, -30] },
        { type: "bunker_conch_compartment_01", pos: [-1.5, -12.4] },
    ],
    art: {
        floor: [
            { sprite: "map-bunker-conch-chamber-floor-01.img", pos: [4, 5], scale: 0.5 },
            { sprite: "map-bunker-conch-chamber-floor-02.img", pos: [34.86, -29.9], scale: 0.5 },
        ],
        ceiling: [
            { sprite: "map-bunker-conch-chamber-ceiling-01.img", pos: [-2, 3.5], scale: 1, tint: 0x5f5f5f },
            { sprite: "map-bunker-conch-chamber-ceiling-02.img", pos: [26.25, -29.9], scale: 1, tint: 0x5f5f5f },
        ],
    },
    ceiling: { vision: { dist: 7, width: 3 } },
    emitters: [
        { type: "bunker_bubbles_01", rot: 0, scale: 0.5, layer: 0, pos: [-2, -13.5] },
    ],
}, {
    bunker_conch_sublevel_01: {},
});

export const BunkerConchCompartment01 = defineBuilding({
    zIdx: 2,
    map: { display: false, color: 0x665a4e, scale: 1 },
    rooms: [
        { rect: [-14, -18, 16, 13], surface: "water", zoom: false },
    ],
    zoom: { outMargin: null },
    zoomRegions: [
        { in: [-14, -13, 11, 11] },
        { in: [5.5, -17, 13.5, -12] },
    ],
    walls: [
        { family: "metal_wall_ext_thicker", from: [-11.5, -15], to: [-11.5, -8] },
        { family: "metal_wall_ext_thicker", from: [-11.5, 6], to: [-11.5, 11] },
        { family: "metal_wall_ext_thicker", from: [-17, 7.5], to: [-13, 7.5] },
        { family: "metal_wall_ext_thicker", from: [-15.5, -5], to: [-15.5, 6] },
        { family: "metal_wall_ext_thicker", from: [-17, -6.5], to: [-10, -6.5] },
        { family: "metal_wall_ext_thicker", from: [-10, -13.5], to: [3, -13.5] },
        { family: "metal_wall_ext_thicker", from: [4.5, -17], to: [4.5, -12] },
        { family: "metal_wall_ext_thicker", from: [3, -18.5], to: [16, -18.5] },
        { family: "metal_wall_ext_thicker", from: [10, -11.5], to: [17, -11.5] },
        { family: "metal_wall_ext_thicker", from: [11.5, -10], to: [11.5, 9] },
        { family: "metal_wall_ext_thicker", from: [-6, 10.5], to: [13, 10.5] },
    ],
    objs: [
        { type: "lab_door_01", pos: [-10, 11], ori: 3 },
        { type: "control_panel_03", pos: [-12.25, 4.25], ori: 1 },
        { type: "control_panel_02", pos: [-12, 0.25], ori: 1 },
        { type: "fire_ext_01", pos: [-3, 8.75], ori: 3, mounted: true },
        { type: "crate_09", pos: [2.75, 6.25], inheritOri: false },
        { type: "crate_01", pos: [7.5, 6.25], ignoreMapSpawnReplacement: true },
        { type: "decal_pipes_02", pos: [7.25, 7.25] },
        { type: "barrel_01", pos: [-3.75, -2], scale: 0.8, inheritOri: false },
        { type: "barrel_01", pos: [-1.25, -4.25], scale: 0.8, inheritOri: false },
        { type: "crate_01", pos: [-7.5, -9.5], ignoreMapSpawnReplacement: true },
        { type: "crate_01", pos: [3.5, -9.5], ignoreMapSpawnReplacement: true },
        { type: "decal_pipes_03", pos: [-5.25, -9.25] },
        { type: "lab_door_01", pos: [13.5, -17] },
    ],
    art: {
        floor: [
            { sprite: "map-bunker-conch-compartment-floor-01a.img", pos: [-3, -0.75], scale: 0.5 },
            { sprite: "map-bunker-conch-compartment-floor-01b.img", pos: [9.75, -17.5], scale: 0.5 },
        ],
        ceiling: [
            { sprite: "map-bunker-conch-compartment-ceiling-01.img", pos: [-0.75, -5.5], scale: 1, tint: 0x5f5f5f },
        ],
    },
    ceiling: { vision: { dist: 7, width: 3 } },
    emitters: [
        { type: "bunker_bubbles_01", rot: 0, scale: 0.5, layer: 0, pos: [-0.5, -1] },
    ],
}, {
    bunker_conch_compartment_01: {},
});

export const BunkerStructure04 = defineStructure({
    terrain: { waterEdge: { dir: { x: -1, y: 0 }, distMin: 15, distMax: 16 } },
    bounds: [[11.5, -4.5, 30.5, 11.5], [38, -40.5, 58, -24.5]],
    layers: [
        { type: "bunker_conch_01", pos: [0, 0] },
        { type: "bunker_conch_sublevel_01", pos: [0, 0] },
    ],
    stairs: [
        { rect: [14.299999999999999, 1.5, 19.5, 5.5], down: "west" },
        { rect: [42.3, -34.5, 47.5, -30.5], down: "west" },
    ],
    mask: [[-17.2, -31.2, 14.2, 12.8], [14.25, -40, 42.25, -24]],
}, {
    bunker_structure_04: {},
});
