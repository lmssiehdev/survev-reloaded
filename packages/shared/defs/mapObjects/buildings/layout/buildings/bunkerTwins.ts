import { defineBuilding } from "../layout.ts";
import { defineStructure } from "../structure.ts";

export const BunkerTwinsStairs01 = defineBuilding({
    zIdx: 1,
    map: { display: true },
    mapShapes: [
        { rect: [-2, -2.25, 2, 4.25], color: 0x9c5110 },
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
            { sprite: "map-bunker-twins-ceiling-01.img", pos: [0, 0], scale: 0.5, rot: 0 },
        ],
    },
}, {
    bunker_twins_stairs_01: {},
});

export const BunkerTwins01 = defineBuilding({
    zIdx: 2,
    map: { display: false, color: 0x665a4e, scale: 1 },
    rooms: [],
    zoom: { outMargin: null },
    walls: [],
    objs: [
        { type: "bunker_twins_stairs_01", pos: [1, 13.5] },
        { type: "bunker_twins_stairs_01", pos: [-1, -13.5], ori: 2 },
        { type: "bunker_twins_stairs_01", pos: [-18.5, 0], ori: 1 },
        { type: "bunker_twins_stairs_01", pos: [18.5, 0], ori: 3 },
        { type: "tree_01cb", pos: [-14.5, 9] },
        { type: "tree_01cb", pos: [10.5, -13.5] },
    ],
    art: {
        floor: [
            { sprite: "map-bunker-vent-02.img", pos: [0, 0], scale: 0.5 },
        ],
        ceiling: [],
    },
    ceiling: { vision: { dist: 5, width: 2.75, linger: 0.5, fadeRate: 6 } },
}, {
    bunker_twins_01: {},
});

export const BunkerTwinsSublevel01 = defineBuilding({
    zIdx: 0,
    map: { display: false, color: 0x665a4e, scale: 1 },
    rooms: [
        { rect: [-16, -11, 16, 11], surface: "tile", data: { isBright: true }, zoom: false },
    ],
    zoom: { outMargin: null },
    zoomRegions: [
        { in: [-15.5, -10.5, 15.5, 10.5] },
    ],
    walls: [
        { family: "concrete_wall_ext", from: [-2, 17.5], to: [4, 17.5] },
        { family: "metal_wall_ext_thicker", from: [-2.5, 10], to: [-2.5, 18] },
        { family: "metal_wall_ext_thicker", from: [4.5, 10], to: [4.5, 18] },
        { family: "metal_wall_ext_thicker", from: [-19, 11.5], to: [-4, 11.5] },
        { family: "metal_wall_ext_thicker", from: [6, 11.5], to: [7.5, 11.5] },
        { family: "metal_wall_ext_thicker", from: [16.5, -13], to: [16.5, -5] },
        { family: "metal_wall_ext_thicker", from: [16.5, 5], to: [16.5, 13] },
        { family: "metal_wall_ext_thicker", from: [-16.5, -13], to: [-16.5, -5] },
        { family: "metal_wall_ext_thicker", from: [-16.5, 5], to: [-16.5, 13] },
        { family: "concrete_wall_ext", from: [-4, -17.5], to: [2, -17.5] },
        { family: "metal_wall_ext_thicker", from: [2.5, -18], to: [2.5, -10] },
        { family: "metal_wall_ext_thicker", from: [-4.5, -18], to: [-4.5, -10] },
        { family: "metal_wall_ext_thicker", from: [-7.5, -11.5], to: [-6, -11.5] },
        { family: "metal_wall_ext_thicker", from: [4, -11.5], to: [19, -11.5] },
        // The concrete ends share a face with the metal walls. Spawning first, they take
        // the hits there (bullets stop instead of ricocheting off the metal).
        { family: "concrete_wall_ext", from: [22.5, -3], to: [22.5, 3] },
        { family: "concrete_wall_ext", from: [-22.5, -3], to: [-22.5, 3] },
        { family: "metal_wall_ext_thicker", from: [-23, 3.5], to: [-15, 3.5] },
        { family: "metal_wall_ext_thicker", from: [15, 3.5], to: [23, 3.5] },
        { family: "metal_wall_ext_thicker", from: [-23, -3.5], to: [-15, -3.5] },
        { family: "metal_wall_ext_thicker", from: [15, -3.5], to: [23, -3.5] },
        { family: "cobalt_wall_int", from: [10.5, 10.385], to: [14.5, 10.385] },
    ],
    objs: [
        { type: "lab_door_locked_01", pos: [-1, 10.5], ori: 3 },
        { type: "lab_door_locked_01", pos: [1, -10.5], ori: 1 },
        { type: "lab_door_locked_01", pos: [15.5, 2], ori: 2 },
        { type: "lab_door_locked_01", pos: [-15.5, -2] },
        { type: "class_shell_03", pos: [0, 0] },
        { type: "vat_01", pos: [-6.75, 6.75], ori: 3 },
        { type: "vat_01", pos: [-12.175, 6.75], ori: 3 },
        { type: "vat_01", pos: [6.75, -6.75], ori: 1 },
        { type: "vat_01", pos: [12.175, -6.75], ori: 1 },
        { type: "control_panel_03", pos: [2.5, -8.25], ori: 2 },
        { type: "barrel_01", pos: [-10, -8], scale: 0.9 },
        { type: "barrel_01", pos: [-13, -6], scale: 0.9 },
        { type: "recorder_14", pos: [-2.5, 8.75], ori: 1 },
        { type: "cobalt_wall_int_4", pos: [-12.5, -10.385], ori: 3 },
        { type: "barrel_01", pos: [10, 8], scale: 0.9 },
        { type: "barrel_01", pos: [13, 6], scale: 0.9 },
        { type: "bunker_twins_compartment_01", pos: [-19.5, -18.5] },
        { type: "bunker_twins_compartment_01", pos: [19.5, 18.5], ori: 2 },
        { type: "button_01b", pos: [-12, 8.5], puzzlePiece: "sniper", layer: 0 },
        { type: "button_01g", pos: [8, -12.25], ori: 1, puzzlePiece: "scout", layer: 0 },
        { type: "switch_01", pos: [18, 3], ori: 2, puzzlePiece: "demo", layer: 0 },
        { type: "switch_01y", pos: [-15, -8.25], ori: 1, puzzlePiece: "assault" },
        { type: "switch_01o", pos: [5.5, 10], puzzlePiece: "tank" },
        { type: "switch_01p", pos: [15, 8.25], ori: 3, puzzlePiece: "medic" },
    ],
    art: {
        floor: [
            { sprite: "map-bunker-twins-chamber-floor-01.img", pos: [0, 0], scale: 0.5 },
        ],
        ceiling: [
            { sprite: "map-bunker-twins-chamber-ceiling-01.img", scale: 1, tint: 0x5f5f5f },
        ],
    },
    puzzle: {
        name: "bunker_twins",
        completeUseType: "cobalt_wall_int_4",
        completeOffDelay: 1,
        completeUseDelay: 2,
        errorResetDelay: 1,
        pieceResetDelay: 6,
        sound: { fail: "door_error_01", complete: "" },
    },
}, {
    bunker_twins_sublevel_01: {},
});

export const BunkerTwinsCompartment01 = defineBuilding({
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
        { family: "metal_wall_ext_thicker", from: [-10.5, -10.5], to: [-10.5, 6.5] },
        { family: "metal_wall_ext_thicker", from: [-9, -9], to: [9, -9] },
        { family: "metal_wall_ext_thicker", from: [10.5, -9.5], to: [10.5, 8.5] },
    ],
    objs: [
        { type: "metal_wall_ext_thicker_49", pos: [-2, 6], ori: 1 },
        { type: "case_09", pos: [6.5, -5.65], inheritOri: false },
        { type: "control_panel_03", pos: [-6.75, -5.5], ori: 1 },
        { type: "vat_03", pos: [-5, -0.5], ori: 1, scale: 1.25 },
    ],
    art: {
        floor: [
            { sprite: "map-bunker-twins-compartment-floor-01.img", pos: [0, -2], scale: 0.5 },
        ],
        ceiling: [
            {
                sprite: "map-bunker-hydra-compartment-ceiling-03.img",
                pos: [0, 0],
                scale: 1,
                tint: 0x5f5f5f,
                rot: 0,
                mirrorX: true,
            },
        ],
    },
}, {
    bunker_twins_compartment_01: {},
});

export const BunkerStructure09 = defineStructure({
    ori: 0,
    bounds: [
        [-2.5, 9.4, 4.5, 21.4],
        [-4.5, -21.4, 2.5, -9.4],
        [14.5, -3.5, 26.5, 8.5],
        [-26.5, -3.5, -14.5, 3.5],
        [2, -18.25, 14, -6.25],
        [-18, 2.5, -6, 14.5],
        [-2.5, -2.5, 2.5, 2.5],
    ],
    layers: [
        { type: "bunker_twins_01", pos: [0, 0] },
        { type: "bunker_twins_sublevel_01", pos: [0, 0] },
    ],
    stairs: [
        { rect: [-1, 11.8, 3, 17], down: "south" },
        { rect: [-3, -17, 1, -11.8], down: "north" },
        { rect: [16.9, -2, 22.1, 2], down: "west" },
        { rect: [-22.1, -2, -16.9, 2], down: "east" },
    ],
    mask: [[-16.75, -11.75, 16.75, 11.75]],
}, {
    bunker_structure_09: {},
});
