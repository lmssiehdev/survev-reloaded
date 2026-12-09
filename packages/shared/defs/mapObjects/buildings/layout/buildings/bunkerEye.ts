import { defineBuilding } from "../layout.ts";
import { defineStructure } from "../structure.ts";

export const BunkerEye01 = defineBuilding({
    zIdx: 1,
    map: { display: true },
    mapShapes: [
        { rect: [-2, 4.25, 2, 10.75], color: 0x6a0000 },
    ],
    rooms: [
        { rect: [-2, 4.5, 2, 11], surface: "container", zoom: false },
    ],
    zoom: { outMargin: null },
    zoomRegions: [
        { in: [-2, 5, 2, 11.5] },
    ],
    walls: [
        { family: "metal_wall_ext", from: [-3, 5.3], to: [3, 5.3] },
        { family: "metal_wall_ext", from: [-2.5, 5], to: [-2.5, 12] },
        { family: "metal_wall_ext", from: [2.5, 5], to: [2.5, 12] },
    ],
    objs: [
        { type: "bush_01", pos: [5, 23], scale: 1.2 },
    ],
    art: {
        floor: [
            { sprite: "map-bunker-generic-floor-01.img", pos: [0, 7.5], scale: 0.5 },
        ],
        ceiling: [
            { sprite: "map-bunker-generic-ceiling-01.img", pos: [0, 7.5], scale: 0.5, rot: 0 },
        ],
    },
    puzzle: {
        name: "bunker_eye_01",
        completeUseType: "eye_door_01",
        completeOffDelay: 1,
        completeUseDelay: 2,
        errorResetDelay: 1,
        pieceResetDelay: 2,
        sound: { fail: "door_error_01", complete: "" },
    },
}, {
    bunker_eye_01: {},
});

export const BunkerEyeSublevel01 = defineBuilding({
    zIdx: 0,
    map: { display: false, color: 0x665a4e, scale: 1 },
    rooms: [
        { rect: [-14, -29, 14, 5], surface: "bunker" },
    ],
    zoom: { outMargin: null },
    walls: [
        { family: "concrete_wall_ext", from: [-3, 11.5], to: [3, 11.5] },
        { family: "metal_wall_ext_thicker", from: [-3.5, 4], to: [-3.5, 12] },
        { family: "metal_wall_ext_thicker", from: [3.5, 4], to: [3.5, 12] },
        { family: "metal_wall_ext_thicker", from: [-9, 5.5], to: [-5, 5.5] },
        { family: "metal_wall_ext_thicker", from: [5, 5.5], to: [9, 5.5] },
        { family: "metal_wall_ext_thicker", from: [-10.5, -27], to: [-10.5, 7] },
        { family: "metal_wall_ext_thicker", from: [9, -26.5], to: [17, -26.5] },
        { family: "metal_wall_ext_thicker", from: [15.5, -25], to: [15.5, -21] },
        { family: "metal_wall_ext_thicker", from: [9, -19.5], to: [17, -19.5] },
        { family: "metal_wall_ext_thicker", from: [10.5, -17], to: [10.5, 7] },
        { family: "stone_wall_int", from: [9.4, -25], to: [9.4, -21] },
    ],
    objs: [
        { type: "metal_wall_column_4x8", pos: [-7.5, -29], ori: 1 },
        { type: "metal_wall_column_4x8", pos: [7.5, -29], ori: 1 },
        { type: "house_door_02", pos: [-2, 5], ori: 3 },
        { type: "stone_04", pos: [12, -23], ori: 2 },
        { type: "recorder_01", pos: [7.5, 2], ori: 2 },
        { type: "control_panel_02b", pos: [-7, 1], ori: 1, puzzlePiece: "swine" },
        { type: "control_panel_02b", pos: [-7, -4], ori: 1, puzzlePiece: "egg" },
        { type: "control_panel_02b", pos: [-7, -9], ori: 1, puzzlePiece: "storm" },
        { type: "control_panel_02b", pos: [-7, -14], ori: 1, puzzlePiece: "caduceus" },
        { type: "control_panel_02b", pos: [-7, -19], ori: 1, puzzlePiece: "crossing" },
        { type: "control_panel_02b", pos: [-7, -24], ori: 1, puzzlePiece: "conch" },
        { type: "control_panel_02b", pos: [7, -4], ori: 3, puzzlePiece: "cloud" },
        { type: "control_panel_02b", pos: [7, -9], ori: 3, puzzlePiece: "hydra" },
        { type: "control_panel_02b", pos: [7, -14], ori: 3, puzzlePiece: "hatchet" },
        { type: "control_panel_02b", pos: [7, -19], ori: 3, puzzlePiece: "harpsichord" },
        { type: "candle_lit_02", pos: [0, -1.5], scale: 0.75 },
        { type: "candle_lit_02", pos: [0, -11.5], scale: 0.75 },
        { type: "candle_lit_02", pos: [0, -21.5], scale: 0.75 },
        { type: "vault_door_eye", pos: [3.5, -30], ori: 1 },
        { type: "bunker_eye_compartment_01", pos: [0, -39] },
    ],
    art: {
        floor: [
            { sprite: "map-bunker-eye-chamber-floor-01a.img", pos: [0, -8.5], scale: 0.5 },
            { sprite: "map-bunker-eye-chamber-floor-01b.img", pos: [13, -23], scale: 0.5 },
        ],
        ceiling: [
            { sprite: "map-bunker-eye-chamber-ceiling-01.img", pos: [0, -12], scale: 1, tint: 0x5f5f5f },
        ],
    },
    ceiling: { vision: { dist: 5, width: 3 } },
    puzzle: {
        name: "bunker_eye_02",
        completeUseType: "vault_door_eye",
        completeOffDelay: 1,
        completeUseDelay: 5.25,
        errorResetDelay: 1,
        pieceResetDelay: 10,
        sound: { fail: "door_error_01", complete: "vault_change_02" },
    },
}, {
    bunker_eye_sublevel_01: {},
});

export const BunkerEyeCompartment01 = defineBuilding({
    zIdx: 2,
    map: { display: false, color: 0x665a4e, scale: 1 },
    rooms: [
        { rect: [-10, -10, 10, 10], surface: "tile" },
    ],
    zoom: { outMargin: null },
    walls: [
        { family: "metal_wall_ext_thicker", from: [10.5, -12], to: [10.5, 8] },
        { family: "metal_wall_ext_thicker", from: [-10.5, -12], to: [-10.5, 8] },
        { family: "metal_wall_ext_thicker", from: [-9, -10.5], to: [9, -10.5] },
    ],
    objs: [
        { type: "loot_tier_eye_02", pos: [0, -3.5] },
        { type: "recorder_02", pos: [-7, -7], ori: 2 },
    ],
    art: {
        floor: [
            { sprite: "map-bunker-eye-compartment-floor-01.img", pos: [0, 0], scale: 0.5 },
        ],
        ceiling: [
            { sprite: "map-bunker-eye-compartment-ceiling-01.img", pos: [0, 0], scale: 1, tint: 0x5f5f5f },
        ],
    },
}, {
    bunker_eye_compartment_01: {},
});

export const CandleLit02 = defineBuilding({
    map: { display: true, displayType: "stone_01" },
    ori: 0,
    rooms: [],
    zoom: { outMargin: null },
    walls: [],
    objs: [
        { type: "candle_01", pos: [0, 0] },
        { type: "decal_light_03", pos: [0, 0], inheritOri: false },
    ],
    art: {
        floor: [
            { sprite: "", scale: 0.5 },
        ],
        ceiling: [],
    },
}, {
    candle_lit_02: {},
});

export const BunkerStructure07 = defineStructure({
    ori: 2,
    bounds: [[-8, 2, 6, 14], [-42, -72, -38, -68], [38, -72, 42, -68], [-2, -32, 2, -28], [3, 21, 7, 25]],
    layers: [
        { type: "bunker_eye_01", pos: [0, 0] },
        { type: "bunker_eye_sublevel_01", pos: [0, 0] },
    ],
    stairs: [
        { rect: [-2, 5.800000000000001, 2, 11], down: "south" },
    ],
    mask: [[-13.5, -50.2, 13.5, 5.800000000000001]],
}, {
    bunker_structure_07: {},
});
