import { defineBuilding, pick } from "../layout.ts";
import { defineStructure } from "../structure.ts";

export const LoggingComplex01 = defineBuilding({
    map: { display: true },
    mapShapes: [],
    groundPatches: [
        { rect: [-55, -55, 55, 55], color: 0x4f4810, roughness: 0.05, offsetDist: 0.5 },
        { rect: [-35.5, 2, -21.5, 12], color: 0x5b5a0b, roughness: 0.05, offsetDist: 0.5 },
        { rect: [-30, -39.5, -19, -30.5], color: 0x5b5a0b, roughness: 0.05, offsetDist: 0.5 },
        { rect: [0, -20, 40, 40], color: 0x5b5a0b, roughness: 0.05, offsetDist: 0.5 },
    ],
    terrain: { grass: true, beach: false, spawnPriority: 10 },
    bridge: { land: [[-55, -54, 55, 46]] },
    rooms: [
        { rect: [-55, -55, 55, 55], surface: "grass", zoom: false },
    ],
    zoom: { outMargin: null },
    bounds: [[-55, -54, 55, 46]],
    walls: [],
    objs: [
        { type: "container_04", pos: [3.75, 14] },
        { type: pick({ crate_01: 4, crate_19: 1 }), pos: [-1.35, 10.25], inheritOri: false },
        { type: pick({ crate_01: 4, crate_19: 1 }), pos: [-6, 12.25], inheritOri: false },
        { type: "barrel_01", pos: [-2, 14.5], scale: 0.9 },
        { type: "warehouse_02", pos: [20, 10], ori: 1 },
        { type: pick({ crate_01: 4, crate_19: 1 }), pos: [35, 24.25], inheritOri: false },
        { type: pick({ crate_01: 4, crate_19: 1 }), pos: [35, 29], inheritOri: false },
        { type: pick({ crate_01: 4, crate_19: 1 }), pos: [39.75, 27], inheritOri: false },
        { type: "tree_07", pos: [47, 13] },
        { type: "tree_02", pos: [50.5, 9.5], inheritOri: false },
        { type: "bunker_structure_06", pos: [38, -12.5] },
        { type: pick({ container_01: 1, container_02: 1, container_03: 1 }), pos: [21, -32], ori: 3 },
        { type: pick({ container_01: 1, container_02: 1, container_03: 1 }), pos: [21, -37.5], ori: 3 },
        { type: "tree_07", pos: [45.5, -31.5] },
        { type: "tree_07", pos: [40.5, -36.5], scale: 1.1 },
        { type: pick({ crate_01: 4, crate_19: 1 }), pos: [21.75, -50], inheritOri: false },
        { type: pick({ crate_01: 4, crate_19: 1 }), pos: [26.75, -49], inheritOri: false },
        { type: "tree_02", pos: [44.5, -50.5], inheritOri: false },
        { type: "tree_09", pos: [-9, 34] },
        { type: "tree_02", pos: [-13.5, 35.5], inheritOri: false },
        { type: "tree_09", pos: [-16.5, 32], ori: 3 },
        { type: "tree_09", pos: [-20, 36], ori: 2 },
        { type: "tree_09", pos: [-24.5, 33], ori: 3 },
        { type: "tree_09", pos: [-31.5, 37], ori: 2 },
        { type: "tree_09", pos: [-32.5, 32], ori: 1 },
        { type: "tree_09", pos: [-40, 35.5], ori: 1 },
        { type: "tree_09", pos: [-44.5, 32.5], ori: 3 },
        { type: "woodpile_02", pos: [-33.5, 23.5] },
        { type: "woodpile_02", pos: [-42.75, 21.5], ori: 1 },
        { type: pick({ crate_01: 4, crate_19: 1 }), pos: [-30.5, 9], inheritOri: false },
        { type: pick({ chest_02: 1, case_04: 1 }), pos: [-30.5, 4.75] },
        { type: pick({ crate_01: 4, crate_19: 1 }), pos: [-25.75, 7], inheritOri: false },
        { type: "woodpile_02", pos: [-14.5, 0.5], ori: 1 },
        { type: "woodpile_02", pos: [-21, -8.75] },
        { type: "barrel_01", pos: [-36.5, -9], scale: 0.9 },
        { type: "barrel_01", pos: [-34, -11.5], scale: 0.9 },
        { type: "outhouse_01", pos: [-48.5, -5], ori: 1 },
        { type: pick({ outhouse_01: 5, outhouse_02: 1 }), pos: [-48.5, -14.5], ori: 1 },
        { type: "woodpile_01", pos: [-51, -20.5] },
        { type: pick({ crate_01: 4, crate_19: 1 }), pos: [-26.75, -36], inheritOri: false },
        { type: pick({ crate_01: 4, crate_19: 1 }), pos: [-22, -34], inheritOri: false },
        { type: "tree_09", pos: [-14.5, -20], ori: 1 },
        { type: "tree_09", pos: [-11.5, -23], ori: 2 },
        { type: "tree_09", pos: [-15.5, -24] },
        { type: "woodpile_02", pos: [-37, -34], ori: 1 },
        { type: "woodpile_02", pos: [-31, -47] },
        { type: "woodpile_02", pos: [-18.75, -45.5] },
        { type: "barrel_01", pos: [-2.5, -35.75], scale: 0.9 },
        { type: "barrel_01", pos: [0.75, -37.5], scale: 0.9 },
        { type: "tree_07", pos: [1, -33], scale: 1.2 },
    ],
    art: {
        floor: [],
        ceiling: [],
    },
}, {
    logging_complex_01: {},
});

export const LoggingComplex02 = defineBuilding({
    map: { display: true },
    mapShapes: [],
    groundPatches: [
        { rect: [-0.5, 15.5, 10.5, 27.5], color: 0x736a22, roughness: 0.05, offsetDist: 0.5 },
        { rect: [-23.75, -18.5, -11.75, -9.5], color: 0x736a22, roughness: 0.05, offsetDist: 0.5 },
        { rect: [16.75, -13.5, 26.25, -6.5], color: 0x736a22, roughness: 0.05, offsetDist: 0.5 },
    ],
    terrain: { grass: true, beach: false, spawnPriority: 10 },
    rooms: [],
    zoom: { outMargin: null },
    bounds: [{ type: 0, pos: { x: 0, y: 0 }, rad: 40 }],
    walls: [],
    objs: [
        { type: "tree_08c", pos: [0, 0], scale: 2 },
        { type: pick({ crate_01: 4, crate_19: 1 }), pos: [2.5, 19.5], inheritOri: false },
        { type: pick({ crate_01: 4, crate_19: 1 }), pos: [7.5, 19], inheritOri: false },
        { type: pick({ crate_01: 4, crate_19: 1 }), pos: [3.5, 24.5], inheritOri: false },
        { type: "crate_04", pos: [-20.5, -13.25] },
        { type: "crate_04", pos: [-15, -14.5] },
        { type: "barrel_01", pos: [23.5, -9.25] },
        { type: "barrel_01", pos: [20, -11] },
    ],
    art: {
        floor: [],
        ceiling: [],
    },
}, {
    logging_complex_02: {},
});

export const LoggingComplex03 = defineBuilding({
    map: { display: true },
    mapShapes: [],
    groundPatches: [
        { rect: [-6.5, -5.5, 6.5, 5.5], color: 0x736a22, roughness: 0.05, offsetDist: 0.5 },
    ],
    terrain: { grass: true, beach: false, spawnPriority: 10 },
    rooms: [],
    zoom: { outMargin: null },
    bounds: [{ type: 0, pos: { x: 0, y: 0 }, rad: 32 }],
    walls: [],
    objs: [
        { type: pick({ crate_01: 4, crate_19: 1 }), pos: [1.75, 2.5], inheritOri: false },
        { type: pick({ crate_01: 4, crate_19: 1 }), pos: [-1.75, -2.5], inheritOri: false },
        { type: "tree_09", pos: [2.75, -2.25] },
        { type: "barrel_01", pos: [-2.75, 2.25] },
    ],
    art: {
        floor: [],
        ceiling: [],
    },
}, {
    logging_complex_03: {},
});

export const LoggingComplex01sp = defineBuilding({
    map: { display: true },
    mapShapes: [],
    groundPatches: [
        { rect: [-55, -55, 55, 55], color: 0x334a0e, roughness: 0.05, offsetDist: 0.5 },
        { rect: [-35.5, 2, -21.5, 12], color: 0x253210, roughness: 0.05, offsetDist: 0.5 },
        { rect: [-30, -39.5, -19, -30.5], color: 0x253210, roughness: 0.05, offsetDist: 0.5 },
        { rect: [0, -20, 40, 40], color: 0x253210, roughness: 0.05, offsetDist: 0.5 },
    ],
    terrain: { grass: true, beach: false, spawnPriority: 10 },
    bridge: { land: [[-55, -54, 55, 46]] },
    rooms: [
        { rect: [-55, -55, 55, 55], surface: "grass", zoom: false },
    ],
    zoom: { outMargin: null },
    bounds: [[-55, -54, 55, 46]],
    walls: [],
    objs: [
        { type: "container_04", pos: [3.75, 14] },
        { type: pick({ crate_01: 4, crate_19: 1 }), pos: [-1.35, 10.25], inheritOri: false },
        { type: pick({ crate_01: 4, crate_19: 1 }), pos: [-6, 12.25], inheritOri: false },
        { type: "barrel_01", pos: [-2, 14.5], scale: 0.9 },
        { type: "warehouse_02", pos: [20, 10], ori: 1 },
        { type: pick({ crate_01: 4, crate_19: 1 }), pos: [35, 24.25], inheritOri: false },
        { type: pick({ crate_01: 4, crate_19: 1 }), pos: [35, 29], inheritOri: false },
        { type: pick({ crate_01: 4, crate_19: 1 }), pos: [39.75, 27], inheritOri: false },
        { type: "tree_07", pos: [47, 13] },
        { type: "tree_02", pos: [50.5, 9.5], inheritOri: false },
        { type: "bunker_structure_06", pos: [38, -12.5] },
        { type: pick({ container_01: 1, container_02: 1, container_03: 1 }), pos: [21, -32], ori: 3 },
        { type: pick({ container_01: 1, container_02: 1, container_03: 1 }), pos: [21, -37.5], ori: 3 },
        { type: "tree_07", pos: [45.5, -31.5] },
        { type: "tree_07", pos: [40.5, -36.5], scale: 1.1 },
        { type: pick({ crate_01: 4, crate_19: 1 }), pos: [21.75, -50], inheritOri: false },
        { type: pick({ crate_01: 4, crate_19: 1 }), pos: [26.75, -49], inheritOri: false },
        { type: "tree_02", pos: [44.5, -50.5], inheritOri: false },
        { type: "tree_09", pos: [-9, 34] },
        { type: "tree_02", pos: [-13.5, 35.5], inheritOri: false },
        { type: "tree_09", pos: [-16.5, 32], ori: 3 },
        { type: "tree_09", pos: [-20, 36], ori: 2 },
        { type: "tree_09", pos: [-24.5, 33], ori: 3 },
        { type: "tree_09", pos: [-31.5, 37], ori: 2 },
        { type: "tree_09", pos: [-32.5, 32], ori: 1 },
        { type: "tree_09", pos: [-40, 35.5], ori: 1 },
        { type: "tree_09", pos: [-44.5, 32.5], ori: 3 },
        { type: "woodpile_02", pos: [-33.5, 23.5] },
        { type: "woodpile_02", pos: [-42.75, 21.5], ori: 1 },
        { type: pick({ crate_01: 4, crate_19: 1 }), pos: [-30.5, 9], inheritOri: false },
        { type: pick({ chest_02: 1, case_04: 1 }), pos: [-30.5, 4.75] },
        { type: pick({ crate_01: 4, crate_19: 1 }), pos: [-25.75, 7], inheritOri: false },
        { type: "woodpile_02", pos: [-14.5, 0.5], ori: 1 },
        { type: "woodpile_02", pos: [-21, -8.75] },
        { type: "barrel_01", pos: [-36.5, -9], scale: 0.9 },
        { type: "barrel_01", pos: [-34, -11.5], scale: 0.9 },
        { type: "outhouse_01", pos: [-48.5, -5], ori: 1 },
        { type: pick({ outhouse_01: 5, outhouse_02: 1 }), pos: [-48.5, -14.5], ori: 1 },
        { type: "woodpile_01", pos: [-51, -20.5] },
        { type: pick({ crate_01: 4, crate_19: 1 }), pos: [-26.75, -36], inheritOri: false },
        { type: pick({ crate_01: 4, crate_19: 1 }), pos: [-22, -34], inheritOri: false },
        { type: "tree_09", pos: [-14.5, -20], ori: 1 },
        { type: "tree_09", pos: [-11.5, -23], ori: 2 },
        { type: "tree_09", pos: [-15.5, -24] },
        { type: "woodpile_02", pos: [-37, -34], ori: 1 },
        { type: "woodpile_02", pos: [-31, -47] },
        { type: "woodpile_02", pos: [-18.75, -45.5] },
        { type: "barrel_01", pos: [-2.5, -35.75], scale: 0.9 },
        { type: "barrel_01", pos: [0.75, -37.5], scale: 0.9 },
        { type: "tree_07", pos: [1, -33], scale: 1.2 },
    ],
    art: {
        floor: [],
        ceiling: [],
    },
}, {
    logging_complex_01sp: {},
});

export const LoggingComplex02sp = defineBuilding({
    map: { display: true },
    mapShapes: [],
    groundPatches: [
        { rect: [-0.5, 15.5, 10.5, 27.5], color: 0x253210, roughness: 0.05, offsetDist: 0.5 },
        { rect: [-23.75, -18.5, -11.75, -9.5], color: 0x253210, roughness: 0.05, offsetDist: 0.5 },
        { rect: [16.75, -13.5, 26.25, -6.5], color: 0x253210, roughness: 0.05, offsetDist: 0.5 },
    ],
    terrain: { grass: true, beach: false, spawnPriority: 10 },
    rooms: [],
    zoom: { outMargin: null },
    bounds: [{ type: 0, pos: { x: 0, y: 0 }, rad: 40 }],
    walls: [],
    objs: [
        { type: "tree_08spc", pos: [0, 0], scale: 2 },
        { type: pick({ crate_01: 4, crate_19: 1 }), pos: [2.5, 19.5], inheritOri: false },
        { type: pick({ crate_01: 4, crate_19: 1 }), pos: [7.5, 19], inheritOri: false },
        { type: pick({ crate_01: 4, crate_19: 1 }), pos: [3.5, 24.5], inheritOri: false },
        { type: "crate_04", pos: [-20.5, -13.25] },
        { type: "crate_04", pos: [-15, -14.5] },
        { type: "barrel_01", pos: [23.5, -9.25] },
        { type: "barrel_01", pos: [20, -11] },
    ],
    art: {
        floor: [],
        ceiling: [],
    },
}, {
    logging_complex_02sp: {},
});

export const LoggingComplex03sp = defineBuilding({
    map: { display: true },
    mapShapes: [],
    groundPatches: [
        { rect: [-6.5, -5.5, 6.5, 5.5], color: 0x253210, roughness: 0.05, offsetDist: 0.5 },
    ],
    terrain: { grass: true, beach: false, spawnPriority: 10 },
    rooms: [],
    zoom: { outMargin: null },
    bounds: [{ type: 0, pos: { x: 0, y: 0 }, rad: 32 }],
    walls: [],
    objs: [
        { type: pick({ crate_01: 4, crate_19: 1 }), pos: [1.75, 2.5], inheritOri: false },
        { type: pick({ crate_01: 4, crate_19: 1 }), pos: [-1.75, -2.5], inheritOri: false },
        { type: "tree_09", pos: [2.75, -2.25] },
        { type: "barrel_01", pos: [-2.75, 2.25] },
    ],
    art: {
        floor: [],
        ceiling: [],
    },
}, {
    logging_complex_03sp: {},
});

export const LoggingComplex02x = defineBuilding({
    map: { display: true },
    mapShapes: [],
    groundPatches: [
        { rect: [-0.5, 15.5, 10.5, 27.5], color: 0x9e9e9e, roughness: 0.05, offsetDist: 0.5 },
        { rect: [-23.75, -18.5, -11.75, -9.5], color: 0x9e9e9e, roughness: 0.05, offsetDist: 0.5 },
        { rect: [16.75, -13.5, 26.25, -6.5], color: 0x9e9e9e, roughness: 0.05, offsetDist: 0.5 },
    ],
    terrain: { grass: true, beach: false, spawnPriority: 10 },
    rooms: [],
    zoom: { outMargin: null },
    bounds: [{ type: 0, pos: { x: 0, y: 0 }, rad: 40 }],
    walls: [],
    objs: [
        { type: "tree_08c", pos: [0, 0], scale: 2 },
        { type: pick({ crate_01: 4, crate_19: 1 }), pos: [2.5, 19.5], inheritOri: false },
        { type: pick({ crate_01: 4, crate_19: 1 }), pos: [7.5, 19], inheritOri: false },
        { type: pick({ crate_01: 4, crate_19: 1 }), pos: [3.5, 24.5], inheritOri: false },
        { type: "crate_04", pos: [-20.5, -13.25] },
        { type: "crate_04", pos: [-15, -14.5] },
        { type: "barrel_01", pos: [23.5, -9.25] },
        { type: "barrel_01", pos: [20, -11] },
    ],
    art: {
        floor: [],
        ceiling: [],
    },
}, {
    logging_complex_02x: {},
});

export const LoggingComplex03x = defineBuilding({
    map: { display: true },
    mapShapes: [],
    groundPatches: [
        { rect: [-6.5, -5.5, 6.5, 5.5], color: 0x9e9e9e, roughness: 0.05, offsetDist: 0.5 },
    ],
    terrain: { grass: true, beach: false, spawnPriority: 10 },
    rooms: [],
    zoom: { outMargin: null },
    bounds: [{ type: 0, pos: { x: 0, y: 0 }, rad: 32 }],
    walls: [],
    objs: [
        { type: pick({ crate_01: 4, crate_19: 1 }), pos: [1.75, 2.5], inheritOri: false },
        { type: pick({ crate_01: 4, crate_19: 1 }), pos: [-1.75, -2.5], inheritOri: false },
        { type: "tree_09", pos: [2.75, -2.25] },
        { type: "barrel_01", pos: [-2.75, 2.25] },
    ],
    art: {
        floor: [],
        ceiling: [],
    },
}, {
    logging_complex_03x: {},
});

export const LoggingComplex01su = defineBuilding({
    map: { display: true },
    mapShapes: [],
    groundPatches: [
        { rect: [-55, -55, 55, 55], color: 0x77ad32, roughness: 0.05, offsetDist: 0.5 },
        { rect: [-35.5, 2, -21.5, 12], color: 0x4e7d13, roughness: 0.05, offsetDist: 0.5 },
        { rect: [-30, -39.5, -19, -30.5], color: 0x4e7d13, roughness: 0.05, offsetDist: 0.5 },
        { rect: [0, -20, 40, 40], color: 0x4e7d13, roughness: 0.05, offsetDist: 0.5 },
    ],
    terrain: { grass: true, beach: false, spawnPriority: 10 },
    bridge: { land: [[-55, -54, 55, 46]] },
    rooms: [
        { rect: [-55, -55, 55, 55], surface: "grass", zoom: false },
    ],
    zoom: { outMargin: null },
    bounds: [[-55, -54, 55, 46]],
    walls: [],
    objs: [
        { type: "container_04", pos: [3.75, 14] },
        { type: pick({ crate_01: 4, crate_19: 1 }), pos: [-1.35, 10.25], inheritOri: false },
        { type: pick({ crate_01: 4, crate_19: 1 }), pos: [-6, 12.25], inheritOri: false },
        { type: "barrel_01", pos: [-2, 14.5], scale: 0.9 },
        { type: "warehouse_02", pos: [20, 10], ori: 1 },
        { type: pick({ crate_01: 4, crate_19: 1 }), pos: [35, 24.25], inheritOri: false },
        { type: pick({ crate_01: 4, crate_19: 1 }), pos: [35, 29], inheritOri: false },
        { type: pick({ crate_01: 4, crate_19: 1 }), pos: [39.75, 27], inheritOri: false },
        { type: "tree_07", pos: [47, 13] },
        { type: "tree_02", pos: [50.5, 9.5], inheritOri: false },
        { type: "bunker_structure_06", pos: [38, -12.5] },
        { type: pick({ container_01: 1, container_02: 1, container_03: 1 }), pos: [21, -32], ori: 3 },
        { type: pick({ container_01: 1, container_02: 1, container_03: 1 }), pos: [21, -37.5], ori: 3 },
        { type: "tree_07", pos: [45.5, -31.5] },
        { type: "tree_07", pos: [40.5, -36.5], scale: 1.1 },
        { type: pick({ crate_01: 4, crate_19: 1 }), pos: [21.75, -50], inheritOri: false },
        { type: pick({ crate_01: 4, crate_19: 1 }), pos: [26.75, -49], inheritOri: false },
        { type: "tree_02", pos: [44.5, -50.5], inheritOri: false },
        { type: "tree_09", pos: [-9, 34] },
        { type: "tree_02", pos: [-13.5, 35.5], inheritOri: false },
        { type: "tree_09", pos: [-16.5, 32], ori: 3 },
        { type: "tree_09", pos: [-20, 36], ori: 2 },
        { type: "tree_09", pos: [-24.5, 33], ori: 3 },
        { type: "tree_09", pos: [-31.5, 37], ori: 2 },
        { type: "tree_09", pos: [-32.5, 32], ori: 1 },
        { type: "tree_09", pos: [-40, 35.5], ori: 1 },
        { type: "tree_09", pos: [-44.5, 32.5], ori: 3 },
        { type: "woodpile_02", pos: [-33.5, 23.5] },
        { type: "woodpile_02", pos: [-42.75, 21.5], ori: 1 },
        { type: pick({ crate_01: 4, crate_19: 1 }), pos: [-30.5, 9], inheritOri: false },
        { type: pick({ chest_02: 1, case_04: 1 }), pos: [-30.5, 4.75] },
        { type: pick({ crate_01: 4, crate_19: 1 }), pos: [-25.75, 7], inheritOri: false },
        { type: "woodpile_02", pos: [-14.5, 0.5], ori: 1 },
        { type: "woodpile_02", pos: [-21, -8.75] },
        { type: "barrel_01", pos: [-36.5, -9], scale: 0.9 },
        { type: "barrel_01", pos: [-34, -11.5], scale: 0.9 },
        { type: "outhouse_01", pos: [-48.5, -5], ori: 1 },
        { type: pick({ outhouse_01: 5, outhouse_02: 1 }), pos: [-48.5, -14.5], ori: 1 },
        { type: "woodpile_01", pos: [-51, -20.5] },
        { type: pick({ crate_01: 4, crate_19: 1 }), pos: [-26.75, -36], inheritOri: false },
        { type: pick({ crate_01: 4, crate_19: 1 }), pos: [-22, -34], inheritOri: false },
        { type: "tree_09", pos: [-14.5, -20], ori: 1 },
        { type: "tree_09", pos: [-11.5, -23], ori: 2 },
        { type: "tree_09", pos: [-15.5, -24] },
        { type: "woodpile_02", pos: [-37, -34], ori: 1 },
        { type: "woodpile_02", pos: [-31, -47] },
        { type: "woodpile_02", pos: [-18.75, -45.5] },
        { type: "barrel_01", pos: [-2.5, -35.75], scale: 0.9 },
        { type: "barrel_01", pos: [0.75, -37.5], scale: 0.9 },
        { type: "tree_07", pos: [1, -33], scale: 1.2 },
    ],
    art: {
        floor: [],
        ceiling: [],
    },
}, {
    logging_complex_01su: {},
});

export const LoggingComplex02su = defineBuilding({
    map: { display: true },
    mapShapes: [],
    groundPatches: [
        { rect: [-0.5, 15.5, 10.5, 27.5], color: 0x4e7d13, roughness: 0.05, offsetDist: 0.5 },
        { rect: [-23.75, -18.5, -11.75, -9.5], color: 0x4e7d13, roughness: 0.05, offsetDist: 0.5 },
        { rect: [16.75, -13.5, 26.25, -6.5], color: 0x4e7d13, roughness: 0.05, offsetDist: 0.5 },
    ],
    terrain: { grass: true, beach: false, spawnPriority: 10 },
    rooms: [],
    zoom: { outMargin: null },
    bounds: [{ type: 0, pos: { x: 0, y: 0 }, rad: 40 }],
    walls: [],
    objs: [
        { type: "tree_08c", pos: [0, 0], scale: 2 },
        { type: pick({ crate_01: 4, crate_19: 1 }), pos: [2.5, 19.5], inheritOri: false },
        { type: pick({ crate_01: 4, crate_19: 1 }), pos: [7.5, 19], inheritOri: false },
        { type: pick({ crate_01: 4, crate_19: 1 }), pos: [3.5, 24.5], inheritOri: false },
        { type: "crate_04", pos: [-20.5, -13.25] },
        { type: "crate_04", pos: [-15, -14.5] },
        { type: "barrel_01", pos: [23.5, -9.25] },
        { type: "barrel_01", pos: [20, -11] },
    ],
    art: {
        floor: [],
        ceiling: [],
    },
}, {
    logging_complex_02su: {},
});

export const LoggingComplex03su = defineBuilding({
    map: { display: true },
    mapShapes: [],
    groundPatches: [
        { rect: [-6.5, -5.5, 6.5, 5.5], color: 0x4e7d13, roughness: 0.05, offsetDist: 0.5 },
    ],
    terrain: { grass: true, beach: false, spawnPriority: 10 },
    rooms: [],
    zoom: { outMargin: null },
    bounds: [{ type: 0, pos: { x: 0, y: 0 }, rad: 32 }],
    walls: [],
    objs: [
        { type: pick({ crate_01: 4, crate_19: 1 }), pos: [1.75, 2.5], inheritOri: false },
        { type: pick({ crate_01: 4, crate_19: 1 }), pos: [-1.75, -2.5], inheritOri: false },
        { type: "tree_09", pos: [2.75, -2.25] },
        { type: "barrel_01", pos: [-2.75, 2.25] },
    ],
    art: {
        floor: [],
        ceiling: [],
    },
}, {
    logging_complex_03su: {},
});

export const BunkerHatchet01 = defineBuilding({
    zIdx: 0,
    map: { display: true },
    mapShapes: [
        { rect: [-3.6, 4.2, 3.6, 15.8], color: 0x665a4e },
    ],
    rooms: [
        { rect: [-2, 4.5, 2, 11], surface: "container", zoom: false },
        { rect: [-3.75, 11, 3.75, 16], surface: "shack", zoom: false },
        { rect: [3.75, 11.5, 6.25, 16], surface: "shack", zoom: false },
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
        { type: "decal_vent_01", pos: [5, 0] },
        { type: "decal_vent_02", pos: [5, -8.5] },
        { type: "tree_07", pos: [6.75, -4.5] },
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
    bunker_hatchet_01: {},
});

export const BunkerHatchetSublevel01 = defineBuilding({
    zIdx: 1,
    map: { display: false, color: 0x665a4e, scale: 1 },
    rooms: [
        { rect: [-16, -13.4, 10, 4.6], surface: "bunker", zoom: false },
    ],
    zoom: { outMargin: null },
    zoomRegions: [
        { in: [-16, -13.65, 10, 4.85] },
    ],
    walls: [
        { family: "concrete_wall_ext", from: [-3, 11.5], to: [3, 11.5] },
        { family: "metal_wall_ext_thicker", from: [-3.5, 4], to: [-3.5, 12] },
        { family: "metal_wall_ext_thicker", from: [3.5, 4], to: [3.5, 12] },
        { family: "metal_wall_ext_thicker", from: [-12, 5.5], to: [-5, 5.5] },
        { family: "metal_wall_ext_thicker", from: [5, 5.5], to: [12, 5.5] },
        { family: "metal_wall_ext_thicker", from: [10.5, -16], to: [10.5, 4] },
        { family: "metal_wall_ext_thicker", from: [-10.5, -6], to: [-10.5, 4] },
        { family: "metal_wall_ext_thicker", from: [-23, -7.5], to: [-9, -7.5] },
        { family: "metal_wall_ext_thicker", from: [-16, -14.5], to: [9, -14.5] },
    ],
    objs: [
        { type: "house_door_02", pos: [-2, 5], ori: 3 },
        { type: "barrel_01", pos: [-5, 0.5], scale: 0.9 },
        { type: "crate_01", pos: [6.75, -10.75], scale: 0.85, ignoreMapSpawnReplacement: true },
        { type: "crate_06", pos: [0, -11] },
        { type: "crate_06", pos: [7, -4], ori: 1 },
        { type: "bunker_hatchet_compartment_01", pos: [-32, -1.5] },
        { type: "bunker_hatchet_compartment_02", pos: [-63.5, -4] },
        { type: "bunker_hatchet_compartment_03", pos: [-55, 20.5] },
    ],
    art: {
        floor: [
            { sprite: "map-bunker-hatchet-chamber-floor-01a.img", pos: [0, -4.5], scale: 0.5 },
            { sprite: "map-bunker-hatchet-chamber-floor-01b.img", pos: [0, 9.25], scale: 0.5 },
            { sprite: "map-bunker-hatchet-chamber-floor-01c.img", pos: [-15, -9.475], scale: 0.5 },
        ],
        ceiling: [
            { sprite: "map-bunker-hatchet-chamber-ceiling-01.img", pos: [-3, -4.5], scale: 1, tint: 0x5f5f5f },
        ],
    },
    ceiling: { vision: { dist: 5, width: 3 } },
}, {
    bunker_hatchet_sublevel_01: {},
});

export const BunkerHatchetCompartment01 = defineBuilding({
    zIdx: 2,
    map: { display: false, color: 0x665a4e, scale: 1 },
    rooms: [
        { rect: [-16, -13, 16, 13], surface: "tile", zoom: false },
    ],
    zoom: { outMargin: null },
    zoomRegions: [
        { in: [-16, -12.5, 16, 12.5] },
    ],
    walls: [
        { family: "metal_wall_ext_thicker", from: [10.5, -4.5], to: [10.5, 8.5] },
        { family: "metal_wall_ext_thicker", from: [-2, 7], to: [9, 7] },
        { family: "metal_wall_ext_thicker", from: [-3.5, 5.5], to: [-3.5, 23.5] },
        { family: "metal_wall_ext_thicker", from: [-10.5, -4.5], to: [-10.5, 16.5] },
        { family: "metal_wall_ext_thicker", from: [-16, -13], to: [16, -13] },
        { family: "metal_wall_ext_thicker", from: [-23, -6], to: [-9, -6] },
        { family: "metal_wall_ext", from: [8.65, -5.5], to: [8.65, 4.5] },
        { family: "metal_wall_ext", from: [-2, 5.15], to: [8, 5.15] },
    ],
    objs: [
        { type: "lab_door_01", pos: [16, -7.5], ori: 2 },
        { type: "lab_door_01", pos: [-16, -7.5], ori: 2 },
        { type: "lab_door_01", pos: [-9, 12.5], ori: 3 },
        { type: "locker_01", pos: [0.5, 5], mounted: true },
        { type: "locker_01", pos: [5.5, 5], mounted: true },
        { type: "locker_01", pos: [8.5, 2], ori: 3, mounted: true },
        { type: "locker_01", pos: [8.5, -3], ori: 3, mounted: true },
        { type: "barrel_01", pos: [1.5, -0.5], scale: 0.9 },
        { type: "fire_ext_01", pos: [0.5, -11.25], ori: 1, scale: 0.9, mounted: true },
        { type: "couch_01", pos: [-7.5, -2.5], ori: 1 },
        { type: "crate_01", pos: [-7, 8.5], scale: 0.85, ignoreMapSpawnReplacement: true },
    ],
    art: {
        floor: [
            { sprite: "map-bunker-hatchet-compartment-floor-01.img", pos: [0, 0.5], scale: 0.5 },
        ],
        ceiling: [
            { sprite: "map-bunker-hatchet-compartment-ceiling-01.img", pos: [0, 0], scale: 1, tint: 0x5f5f5f },
        ],
    },
}, {
    bunker_hatchet_compartment_01: {},
});

export const BunkerHatchetCompartment02 = defineBuilding({
    zIdx: 2,
    map: { display: false, color: 0x665a4e, scale: 1 },
    rooms: [
        { rect: [-16, -15, 16, 15], surface: "tile", zoom: false },
    ],
    zoom: { outMargin: null },
    zoomRegions: [
        { in: [-16.5, -15, 15.5, 15] },
    ],
    walls: [
        { family: "metal_wall_ext_thicker", from: [7.5, -10.5], to: [15.5, -10.5] },
        { family: "metal_wall_ext_thicker", from: [10, -2], to: [10, 11] },
        { family: "metal_wall_ext_thicker", from: [-2.5, 9.5], to: [8.5, 9.5] },
        { family: "metal_wall_ext_thicker", from: [6, -17], to: [6, -9] },
        { family: "metal_wall_ext_thicker", from: [-7.5, -16.5], to: [4.5, -16.5] },
        { family: "metal_wall_ext_thicker", from: [-9, -17], to: [-9, -10] },
        { family: "metal_wall_ext_thicker", from: [-18.5, -8.5], to: [-7.5, -8.5] },
        { family: "metal_wall_ext_thicker", from: [-17, -7], to: [-17, 8] },
        { family: "metal_wall_ext_thicker", from: [-15.5, 6.5], to: [-9.5, 6.5] },
        { family: "metal_wall_ext_thicker", from: [-11, 8], to: [-11, 33] },
        { family: "metal_wall_ext_thicker", from: [-4, 8], to: [-4, 22] },
    ],
    objs: [
        { type: "lab_door_01", pos: [-5.5, 15], ori: 1 },
        { type: "crate_01", pos: [-1.25, 0.5], scale: 0.85, ignoreMapSpawnReplacement: true },
        { type: "crate_01", pos: [2.75, -1.75], scale: 0.85, ignoreMapSpawnReplacement: true },
        { type: "crate_04", pos: [3, 2.5], scale: 0.85 },
        { type: "crate_01", pos: [-7.5, 11], scale: 0.85, ignoreMapSpawnReplacement: true },
        { type: "control_panel_06", pos: [2, 6.25] },
        { type: "control_panel_06", pos: [6.75, 1.5], ori: 3 },
        { type: "loot_tier_hatchet_melee", pos: [6.75, 6.25] },
        { type: "glass_wall_12_2", pos: [-10.5, -1] },
        { type: "glass_wall_12_2", pos: [-1.5, -10], ori: 1 },
        { type: "loot_tier_imperial_outfit", pos: [-13.5, -4.5] },
        { type: "loot_tier_pineapple_outfit", pos: [-13.5, -1] },
        { type: "loot_tier_tarkhany_outfit", pos: [-13.5, 2.5] },
        { type: "loot_tier_spetsnaz_outfit", pos: [-5, -13] },
        { type: "loot_tier_lumber_outfit", pos: [-1.5, -13] },
        { type: "loot_tier_verde_outfit", pos: [2, -13] },
    ],
    art: {
        floor: [
            { sprite: "map-bunker-hatchet-compartment-floor-02a.img", pos: [4, -8.25], scale: 0.5 },
            { sprite: "map-bunker-hatchet-compartment-floor-02b.img", pos: [0.75, 6], scale: 0.5 },
            { sprite: "map-bunker-hatchet-compartment-floor-02c.img", pos: [-14, 0.5], scale: 0.5 },
            { sprite: "map-bunker-hatchet-compartment-floor-02d.img", pos: [-6.27, 14.25], scale: 0.5 },
        ],
        ceiling: [
            { sprite: "map-bunker-hatchet-compartment-ceiling-02.img", pos: [-0.5, -0.5], scale: 1, tint: 0x5f5f5f },
        ],
    },
}, {
    bunker_hatchet_compartment_02: {},
});

export const BunkerHatchetCompartment03 = defineBuilding({
    zIdx: 2,
    map: { display: false, color: 0x665a4e, scale: 1 },
    rooms: [
        { rect: [-19, -10, 19, 10], surface: "tile", zoom: false },
    ],
    zoom: { outMargin: null },
    zoomRegions: [
        { in: [-19, -9.5, 19, 9.5] },
    ],
    walls: [
        { family: "metal_wall_ext_thicker", from: [-11, -4], to: [14, -4] },
        { family: "metal_wall_ext_thicker", from: [3, 3], to: [21, 3] },
        { family: "metal_wall_ext_thicker", from: [1.5, 1.5], to: [1.5, 11.5] },
        { family: "metal_wall_ext_thicker", from: [-21, 10], to: [0, 10] },
    ],
    objs: [
        { type: "crate_01", pos: [-16, -5], scale: 0.85, ignoreMapSpawnReplacement: true },
        { type: "crate_01", pos: [3, -0.5], scale: 0.85, ignoreMapSpawnReplacement: true },
        { type: "crate_06", pos: [-11.75, -1.05], scale: 0.85 },
        { type: "crate_06", pos: [-7, -1.05], scale: 0.85 },
        { type: "case_03", pos: [-2.5, 6.5] },
        { type: "barrel_01", pos: [-7, 6.75], scale: 0.9 },
        { type: "barrel_01", pos: [-11, 5.5], scale: 0.9 },
    ],
    art: {
        floor: [
            { sprite: "map-bunker-hatchet-compartment-floor-03a.img", pos: [-14.5, -8.5], scale: 0.5 },
            { sprite: "map-bunker-hatchet-compartment-floor-03b.img", pos: [-9, 3], scale: 0.5 },
            { sprite: "map-bunker-hatchet-compartment-floor-03c.img", pos: [5.5, -0.25], scale: 0.5 },
            { sprite: "map-bunker-hatchet-compartment-floor-03d.img", pos: [14.5, -3.75], scale: 0.5 },
        ],
        ceiling: [
            { sprite: "map-bunker-hatchet-compartment-ceiling-03.img", pos: [0, 0], scale: 1, tint: 0x5f5f5f },
        ],
    },
}, {
    bunker_hatchet_compartment_03: {},
});

export const BunkerStructure06 = defineStructure({
    bounds: [[-6, -7.5, 8, 19.5]],
    layers: [
        { type: "bunker_hatchet_01", pos: [0, 0] },
        { type: "bunker_hatchet_sublevel_01", pos: [0, 0] },
    ],
    stairs: [
        { rect: [-2, 5.800000000000001, 2, 11], down: "south" },
    ],
    mask: [[-16, -13.2, 10, 5.8], [-80.025, -18.95, -16.025, 30.95]],
}, {
    bunker_structure_06: {},
});
