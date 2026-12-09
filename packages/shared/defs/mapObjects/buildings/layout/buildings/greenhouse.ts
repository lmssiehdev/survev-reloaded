import { defineBuilding, pick } from "../layout.ts";
import { defineStructure } from "../structure.ts";

export const Greenhouse01 = defineBuilding({
    zIdx: 1,
    map: { display: true, color: 0x1e737c, scale: 1 },
    rooms: [
        { rect: [-13, -20, 13, 20], surface: "tile", zoom: false },
        { rect: [-2, -20, 2, 20], surface: "house", zoom: false },
    ],
    zoom: { outMargin: null },
    zoomRegions: [
        { in: [-12.5, -19.5, 12.5, 19.5], out: [-14, -22, 14, 22] },
    ],
    bounds: [[-15, -25, 15, 25], [-17.5, 4.5, -12.5, 13.5], [13, -9.5, 22, -4.5]],
    walls: [
        {
            family: "glass_wall",
            from: [-12, 19.5],
            to: [12, 19.5],
            doors: [{ from: 2, to: -2, type: "house_door_05", offset: 0.25 }],
        },
        {
            family: "glass_wall",
            from: [-12, -19.5],
            to: [12, -19.5],
            doors: [{ from: -2, to: 2, type: "house_door_05", offset: -0.25 }],
        },
        { family: "glass_wall", from: [-12.5, -20], to: [-12.5, -10] },
        { family: "glass_wall", from: [-12.5, -10], to: [-12.5, 0] },
        { family: "glass_wall", from: [-12.5, 0], to: [-12.5, 10] },
        { family: "glass_wall", from: [-12.5, 10], to: [-12.5, 20] },
        { family: "glass_wall", from: [12.5, -20], to: [12.5, -10] },
        { family: "glass_wall", from: [12.5, -10], to: [12.5, 0] },
        { family: "glass_wall", from: [12.5, 0], to: [12.5, 10] },
        { family: "glass_wall", from: [12.5, 10], to: [12.5, 20] },
    ],
    objs: [
        { type: pick({ planter_01: 1, planter_02: 1, planter_03: 1 }), pos: [-4.5, 14.5] },
        { type: pick({ planter_01: 1, planter_02: 1, planter_03: 1 }), pos: [-7, 2.5], ori: 1 },
        { type: pick({ planter_01: 1, planter_02: 1, planter_03: 1 }), pos: [-7, -2.5], ori: 1 },
        { type: pick({ planter_01: 1, planter_02: 1, planter_03: 1 }), pos: [-4.5, -14.5] },
        { type: pick({ planter_01: 1, planter_02: 1, planter_03: 1 }), pos: [4.5, 14.5] },
        { type: pick({ planter_01: 1, planter_02: 1, planter_03: 1 }), pos: [7, 2.5], ori: 1 },
        { type: pick({ planter_01: 1, planter_02: 1, planter_03: 1 }), pos: [7, -2.5], ori: 1 },
        { type: pick({ planter_01: 1, planter_02: 1, planter_03: 1 }), pos: [4.5, -14.5] },
        { type: "barrel_01", pos: [-15, 11], scale: 0.9 },
        { type: "sandbags_02", pos: [-15, 7] },
        { type: "sandbags_02", pos: [15.5, -7], ori: 1 },
        { type: "barrel_01", pos: [19.5, -7], scale: 0.9 },
        { type: "bunker_structure_08", pos: [-9.5, -15.5] },
    ],
    art: {
        floor: [
            { sprite: "map-building-greenhouse-floor-01.img", pos: [0, 10], scale: 0.5, rot: 2 },
            { sprite: "map-building-greenhouse-floor-01.img", pos: [0, -10], scale: 0.5 },
            { sprite: "map-building-porch-01.img", pos: [0, 21], scale: 0.5, rot: 0 },
            { sprite: "map-building-porch-01.img", pos: [0, -21], scale: 0.5, rot: 2 },
        ],
        ceiling: [
            { sprite: "map-building-greenhouse-ceiling-01.img", pos: [0, -9.85], scale: 1 },
            { sprite: "map-building-greenhouse-ceiling-01.img", pos: [0, 9.85], scale: 1, mirrorY: true },
        ],
    },
    ceiling: {
        vision: { dist: 7.5, width: 2.75, linger: 0.5, fadeRate: 6 },
        destroy: {
            wallCount: 7,
            particle: "greenhouseBreak",
            particleCount: 60,
            residue: "",
            sound: "ceiling_break_02",
        },
    },
}, {
    greenhouse_01: {},
});

export const Greenhouse02 = defineBuilding({
    zIdx: 1,
    map: { display: true, color: 0x1e737c, scale: 1 },
    rooms: [
        { rect: [-13, -20, 13, 20], surface: "tile", zoom: false },
        { rect: [-2, -20, 2, 20], surface: "house", zoom: false },
    ],
    zoom: { outMargin: null },
    zoomRegions: [
        { in: [-12.5, -19.5, 12.5, 19.5], out: [-14, -22, 14, 22] },
    ],
    bounds: [[-15, -25, 15, 25], [-17.5, 4.5, -12.5, 13.5], [13, -9.5, 22, -4.5]],
    walls: [
        {
            family: "glass_wall",
            from: [-12, 19.5],
            to: [12, 19.5],
            doors: [{ from: 2, to: -2, type: "house_door_05", offset: 0.25 }],
        },
        {
            family: "glass_wall",
            from: [-12, -19.5],
            to: [12, -19.5],
            doors: [{ from: -2, to: 2, type: "house_door_05", offset: -0.25 }],
        },
        { family: "glass_wall", from: [-12.5, -20], to: [-12.5, -10] },
        { family: "glass_wall", from: [-12.5, -10], to: [-12.5, 0] },
        { family: "glass_wall", from: [-12.5, 0], to: [-12.5, 10] },
        { family: "glass_wall", from: [-12.5, 10], to: [-12.5, 20] },
        { family: "glass_wall", from: [12.5, -20], to: [12.5, -10] },
        { family: "glass_wall", from: [12.5, -10], to: [12.5, 0] },
        { family: "glass_wall", from: [12.5, 0], to: [12.5, 10] },
        { family: "glass_wall", from: [12.5, 10], to: [12.5, 20] },
    ],
    objs: [
        { type: pick({ planter_06: 2, "": 1 }), pos: [-4.5, 14.5] },
        { type: pick({ planter_06: 2, "": 1 }), pos: [-7, 2.5], ori: 1 },
        { type: pick({ planter_06: 2, "": 1 }), pos: [-7, -2.5], ori: 1 },
        { type: pick({ planter_06: 2, "": 1 }), pos: [-4.5, -14.5] },
        { type: pick({ planter_06: 2, "": 1 }), pos: [4.5, 14.5] },
        { type: pick({ planter_06: 2, "": 1 }), pos: [7, 2.5], ori: 1 },
        { type: pick({ planter_06: 2, "": 1 }), pos: [7, -2.5], ori: 1 },
        { type: pick({ planter_06: 2, "": 1 }), pos: [4.5, -14.5] },
        { type: "barrel_01", pos: [-15, 11], scale: 0.9 },
        { type: "sandbags_02", pos: [-15, 7] },
        { type: "sandbags_02", pos: [15.5, -7], ori: 1 },
        { type: "barrel_01", pos: [19.5, -7], scale: 0.9 },
        { type: "bunker_structure_08b", pos: [-9.5, -15.5] },
    ],
    art: {
        floor: [
            { sprite: "map-building-greenhouse-floor-02.img", pos: [0, 10], scale: 0.5, rot: 2 },
            { sprite: "map-building-greenhouse-floor-02.img", pos: [0, -10], scale: 0.5 },
            { sprite: "map-building-porch-01.img", pos: [0, 21], scale: 0.5, rot: 0 },
            { sprite: "map-building-porch-01.img", pos: [0, -21], scale: 0.5, rot: 2 },
        ],
        ceiling: [
            { sprite: "map-building-greenhouse-ceiling-02.img", scale: 1 },
        ],
    },
    ceiling: {
        vision: { dist: 7.5, width: 2.75, linger: 0.5, fadeRate: 6 },
        destroy: {
            wallCount: 7,
            particle: "greenhouseBreak",
            particleCount: 60,
            residue: "",
            sound: "ceiling_break_02",
        },
    },
}, {
    greenhouse_02: {},
});

export const BunkerChrys01 = defineBuilding({
    zIdx: 2,
    map: { display: false },
    mapShapes: [
        { rect: [-3.6, 4.2, 3.6, 15.8], color: 0x665a4e },
    ],
    rooms: [
        { rect: [-1.5, -3.25, 1.5, 3.25], surface: "container", zoom: false },
    ],
    zoom: { outMargin: null },
    zoomRegions: [
        { in: [-1.5, -3.5, 1.5, 3] },
    ],
    walls: [
        { family: "metal_wall_ext", from: [-2.5, -3], to: [2.5, -3] },
    ],
    objs: [
        { type: "metal_wall_ext_7", pos: [-2, 0.1] },
        { type: "metal_wall_ext_7", pos: [2, 0.1] },
    ],
    art: {
        floor: [
            { sprite: "map-bunker-generic-floor-03.img", pos: [0, 0], scale: 0.5 },
        ],
        ceiling: [
            { sprite: "map-bunker-generic-ceiling-02.img", pos: [0, 0], scale: 0.5, rot: 0 },
        ],
    },
}, {
    bunker_chrys_01: {},
});

export const BunkerChrysSublevel01 = defineBuilding({
    zIdx: 1,
    map: { display: false, color: 0x665a4e, scale: 1 },
    rooms: [
        { rect: [-3.5, -21, 25.5, -3], surface: "bunker" },
    ],
    zoom: { outMargin: null },
    walls: [
        { family: "concrete_wall_ext", from: [-2.5, 4], to: [2.5, 4] },
        { family: "metal_wall_ext_thicker", from: [-3, -21.5], to: [-3, 4.5] },
        { family: "metal_wall_ext_thicker", from: [3, -4.5], to: [3, 4.5] },
        { family: "metal_wall_ext_thicker", from: [4.5, -3], to: [23.5, -3] },
        { family: "metal_wall_ext_thicker", from: [-1.5, -20], to: [23.5, -20] },
        { family: "metal_wall_ext_thicker", from: [25, -21.5], to: [25, -1.5], gaps: [[-13.5, -9.5]] },
    ],
    objs: [
        { type: "locker_01", pos: [4.5, -4.15], mounted: true },
        { type: "locker_03", pos: [8, -4.15], mounted: true },
        { type: "barrel_01", pos: [0.5, -16.5], scale: 0.9 },
        { type: "crate_01", pos: [12, -9.5], scale: 0.8 },
        { type: "crate_01", pos: [12, -13.5], scale: 0.8 },
        { type: "couch_01", pos: [15.5, -11.5], ori: 1 },
        { type: "screen_01", pos: [23, -11.5], ori: 1 },
        { type: "switch_01", pos: [18.5, -4.25], puzzlePiece: "ichi" },
        { type: "switch_01", pos: [21.5, -4.25], puzzlePiece: "shi" },
        { type: "switch_01", pos: [18.5, -18.75], ori: 2, puzzlePiece: "ni" },
        { type: "switch_01", pos: [21.5, -18.75], ori: 2, puzzlePiece: "san" },
        { type: "lab_door_chrys", pos: [25.5, -9.5], ori: 2 },
        { type: "bunker_chrys_compartment_01", pos: [39.5, -6] },
        { type: "bunker_chrys_compartment_02", pos: [43.5, 19] },
        { type: "bunker_chrys_compartment_03", pos: [43.5, 43] },
    ],
    art: {
        floor: [
            { sprite: "map-bunker-chrys-chamber-floor-01a.img", pos: [0, 1.85], scale: 0.5 },
            { sprite: "map-bunker-chrys-chamber-floor-01b.img", pos: [11, -10.75], scale: 0.5 },
        ],
        ceiling: [
            { sprite: "map-bunker-chrys-chamber-ceiling-01.img", pos: [11.5, -11], scale: 1, tint: 0x5e574b },
        ],
    },
    puzzle: {
        name: "bunker_chrys_01",
        completeUseType: "lab_door_chrys",
        completeOffDelay: 1,
        completeUseDelay: 2,
        errorResetDelay: 1,
        pieceResetDelay: 10,
        sound: { fail: "door_error_01", complete: "none" },
    },
}, {
    bunker_chrys_sublevel_01: {},
});

export const BunkerChrysSublevel01b = defineBuilding({
    zIdx: 1,
    map: { display: false, color: 0x665a4e, scale: 1 },
    rooms: [
        { rect: [-3.5, -21, 25.5, -3], surface: "bunker" },
    ],
    zoom: { outMargin: null },
    walls: [
        { family: "concrete_wall_ext", from: [-2.5, 4], to: [2.5, 4] },
        { family: "metal_wall_ext_thicker", from: [-3, -21.5], to: [-3, 4.5] },
        { family: "metal_wall_ext_thicker", from: [3, -4.5], to: [3, 4.5] },
        { family: "metal_wall_ext_thicker", from: [4.5, -3], to: [23.5, -3] },
        { family: "metal_wall_ext_thicker", from: [-1.5, -20], to: [23.5, -20] },
        { family: "metal_wall_ext_thicker", from: [25, -21.5], to: [25, -1.5], gaps: [[-13.5, -9.5]] },
    ],
    objs: [
        { type: "locker_01", pos: [4.5, -4.15], mounted: true },
        { type: "barrel_01", pos: [0.5, -16.5], scale: 0.9 },
        { type: "crate_01", pos: [12, -9.5], scale: 0.8, ignoreMapSpawnReplacement: true },
        { type: "crate_01", pos: [12, -13.5], scale: 0.8, ignoreMapSpawnReplacement: true },
        { type: "couch_01", pos: [15.5, -11.5], ori: 1 },
        { type: "switch_02", pos: [18.5, -4.25] },
        { type: "switch_02", pos: [21.5, -4.25] },
        { type: "switch_02", pos: [18.5, -18.75], ori: 2 },
        { type: "switch_02", pos: [21.5, -18.75], ori: 2 },
        { type: "lab_door_01", pos: [25.5, -9.5], ori: 2 },
        { type: "bunker_chrys_compartment_01b", pos: [39.5, -6] },
        { type: "bunker_chrys_compartment_02b", pos: [43.5, 19] },
        { type: "bunker_chrys_compartment_03b", pos: [43.5, 43] },
    ],
    art: {
        floor: [
            { sprite: "map-bunker-chrys-chamber-floor-01a.img", pos: [0, 1.85], scale: 0.5 },
            { sprite: "map-bunker-chrys-chamber-floor-01b.img", pos: [11, -10.75], scale: 0.5 },
        ],
        ceiling: [
            { sprite: "map-bunker-chrys-chamber-ceiling-01.img", pos: [11.5, -11], scale: 1, tint: 0x5e574b },
        ],
    },
}, {
    bunker_chrys_sublevel_01b: {},
});

export const BunkerChrysCompartment01 = defineBuilding({
    zIdx: 2,
    map: { display: false, color: 0x665a4e, scale: 1 },
    rooms: [
        { rect: [-14, -11, 14, 15], surface: "tile" },
    ],
    zoom: { outMargin: null },
    walls: [
        { family: "metal_wall_ext_thicker", from: [-13, -2], to: [-9, -2] },
        { family: "metal_wall_ext_thicker", from: [-13, 1], to: [-9, 1] },
        { family: "metal_wall_ext_thicker", from: [-13, -9], to: [14, -9] },
        { family: "metal_wall_ext_thicker", from: [15.5, -10.5], to: [15.5, 31.5] },
        { family: "metal_wall_ext_thicker", from: [-7.5, 0], to: [-7.5, 34] },
    ],
    objs: [
        { type: "metal_wall_column_4x8", pos: [-3.5, 14.5], ori: 1 },
        { type: "metal_wall_column_4x8", pos: [11.5, 14.5], ori: 1 },
        { type: pick({ planter_07: 1, "": 1 }), pos: [-0.5, 7] },
        { type: pick({ planter_07: 1, "": 1 }), pos: [2.5, 7] },
        { type: pick({ planter_07: 1, "": 1 }), pos: [5.5, 7] },
        { type: "planter_04", pos: [8.5, 7], puzzlePiece: "leaves" },
        { type: pick({ planter_07: 1, "": 1 }), pos: [-0.5, 4] },
        { type: pick({ planter_07: 1, "": 1 }), pos: [8.5, 4] },
        { type: "planter_04", pos: [-0.5, 1], puzzlePiece: "frost" },
        { type: pick({ planter_07: 1, "": 1 }), pos: [8.5, 1] },
        { type: pick({ planter_07: 1, "": 1 }), pos: [-0.5, -2] },
        { type: "planter_04", pos: [2.5, -2], puzzlePiece: "flower" },
        { type: "planter_04", pos: [5.5, -2], puzzlePiece: "moon" },
        { type: pick({ planter_07: 1, "": 1 }), pos: [8.5, -2] },
        { type: "vault_door_chrys_01", pos: [0.5, 15.5], ori: 3 },
        { type: "recorder_05", pos: [-7.75, -1.75] },
        { type: "loot_tier_chrys_01", pos: [12, -5.5] },
    ],
    art: {
        floor: [
            { sprite: "map-bunker-chrys-compartment-floor-01a.img", pos: [-12.5, -4.5], scale: 0.5 },
            { sprite: "map-bunker-chrys-compartment-floor-01d.img", pos: [3.5, 2], scale: 0.5 },
        ],
        ceiling: [
            { sprite: "map-bunker-chrys-compartment-ceiling-01a.img", pos: [-10.5, -2.5], scale: 1, tint: 0x5e574b },
            { sprite: "map-bunker-chrys-compartment-ceiling-01b.img", pos: [4, 3], scale: 1, tint: 0x5e574b },
        ],
    },
    puzzle: {
        name: "bunker_chrys_02",
        completeUseType: "vault_door_chrys_01",
        completeOffDelay: 1,
        completeUseDelay: 5.5,
        errorResetDelay: 1,
        pieceResetDelay: 10,
        sound: { fail: "door_error_01", complete: "vault_change_03" },
    },
}, {
    bunker_chrys_compartment_01: {},
});

export const BunkerChrysCompartment01b = defineBuilding({
    zIdx: 2,
    map: { display: false, color: 0x665a4e, scale: 1 },
    rooms: [
        { rect: [-14, -11, 14, 15], surface: "tile" },
    ],
    zoom: { outMargin: null },
    walls: [
        { family: "metal_wall_ext_thicker", from: [-13, -2], to: [-9, -2] },
        { family: "metal_wall_ext_thicker", from: [-13, 1], to: [-9, 1] },
        { family: "metal_wall_ext_thicker", from: [-13, -9], to: [14, -9] },
        { family: "metal_wall_ext_thicker", from: [15.5, -10.5], to: [15.5, 31.5] },
        { family: "metal_wall_ext_thicker", from: [-7.5, 0], to: [-7.5, 34] },
    ],
    objs: [
        { type: "metal_wall_column_4x8", pos: [-3.5, 14.5], ori: 1 },
        { type: "metal_wall_column_4x8", pos: [11.5, 14.5], ori: 1 },
        { type: pick({ planter_07: 2, "": 1 }), pos: [-0.5, 7] },
        { type: pick({ planter_07: 2, "": 1 }), pos: [2.5, 7] },
        { type: pick({ planter_07: 2, "": 1 }), pos: [5.5, 7] },
        { type: pick({ planter_07: 2, "": 1 }), pos: [8.5, 7] },
        { type: pick({ planter_07: 2, "": 1 }), pos: [-0.5, 4] },
        { type: pick({ planter_07: 2, "": 1 }), pos: [8.5, 4] },
        { type: pick({ planter_07: 2, "": 1 }), pos: [-0.5, 1] },
        { type: pick({ planter_07: 2, "": 1 }), pos: [8.5, 1] },
        { type: pick({ planter_07: 2, "": 1 }), pos: [-0.5, -2] },
        { type: pick({ planter_07: 2, "": 1 }), pos: [2.5, -2] },
        { type: pick({ planter_07: 2, "": 1 }), pos: [5.5, -2] },
        { type: pick({ planter_07: 2, "": 1 }), pos: [8.5, -2] },
        { type: "vault_door_chrys_02", pos: [0.5, 15.5] },
    ],
    art: {
        floor: [
            { sprite: "map-bunker-chrys-compartment-floor-01a.img", pos: [-12.5, -4.5], scale: 0.5 },
            { sprite: "map-bunker-chrys-compartment-floor-01c.img", pos: [3.5, 2], scale: 0.5 },
        ],
        ceiling: [
            { sprite: "map-bunker-chrys-compartment-ceiling-01a.img", pos: [-10.5, -2.5], scale: 1, tint: 0x5e574b },
            { sprite: "map-bunker-chrys-compartment-ceiling-01b.img", pos: [4, 3], scale: 1, tint: 0x5e574b },
        ],
    },
    puzzle: {
        name: "bunker_chrys_02",
        completeUseType: "vault_door_chrys_02",
        completeOffDelay: 1,
        completeUseDelay: 5.5,
        errorResetDelay: 1,
        pieceResetDelay: 10,
        sound: { fail: "door_error_01", complete: "vault_change_03" },
    },
}, {
    bunker_chrys_compartment_01b: {},
});

export const BunkerChrysCompartment02 = defineBuilding({
    zIdx: 2,
    map: { display: false, color: 0x665a4e, scale: 1 },
    rooms: [
        { rect: [-10, -10, 10, 10], surface: "bunker", zoom: false },
    ],
    zoom: { outMargin: null },
    zoomRegions: [
        { in: [-10, -11, 10, 11] },
    ],
    walls: [
        { family: "metal_wall_ext_thicker", from: [-10, 6], to: [-6, 6] },
        { family: "metal_wall_ext_thicker", from: [6, 6], to: [10, 6] },
        { family: "metal_wall_ext_thicker", from: [-7.5, 7.5], to: [-7.5, 13.5] },
        { family: "metal_wall_ext_thicker", from: [7.5, 7.5], to: [7.5, 13.5] },
        { family: "metal_wall_ext_thicker", from: [-6, 12], to: [6, 12], gaps: [[-2, 2]] },
        { family: "glass_wall", from: [-6, 5], to: [6, 5] },
    ],
    objs: [
        { type: "loot_tier_chrys_02", pos: [8, -6.5] },
        { type: "control_panel_06", pos: [-8.5, 1.5], ori: 1 },
    ],
    art: {
        floor: [
            { sprite: "map-bunker-chrys-compartment-floor-02a.img", pos: [0, -2.75], scale: 0.5 },
            { sprite: "map-bunker-chrys-compartment-floor-02b.img", pos: [0, 9.75], scale: 0.5 },
        ],
        ceiling: [
            { sprite: "map-bunker-chrys-compartment-ceiling-02a.img", pos: [0, 8.5], scale: 1, tint: 0x5e574b },
            { sprite: "map-bunker-chrys-compartment-ceiling-02b.img", pos: [0, -2.5], scale: 1, tint: 0x5e574b },
        ],
    },
}, {
    bunker_chrys_compartment_02: {},
});

export const BunkerChrysCompartment02b = defineBuilding({
    zIdx: 2,
    map: { display: false, color: 0x665a4e, scale: 1 },
    rooms: [
        { rect: [-10, -10, 10, 10], surface: "bunker", zoom: false },
    ],
    zoom: { outMargin: null },
    zoomRegions: [
        { in: [-10, -11, 10, 11] },
    ],
    walls: [
        { family: "metal_wall_ext_thicker", from: [-10, 6], to: [-6, 6] },
        { family: "metal_wall_ext_thicker", from: [6, 6], to: [10, 6] },
        { family: "metal_wall_ext_thicker", from: [-7.5, 7.5], to: [-7.5, 13.5] },
        { family: "metal_wall_ext_thicker", from: [7.5, 7.5], to: [7.5, 13.5] },
        { family: "metal_wall_ext_thicker", from: [-6, 12], to: [6, 12], gaps: [[-2, 2]] },
        { family: "stone_wall_int", from: [-2, 10.9], to: [2, 10.9] },
    ],
    objs: [
        { type: "loot_tier_chrys_01", pos: [8, -6.5] },
        { type: "control_panel_06", pos: [-8.5, 1.5], ori: 1 },
        { type: "control_panel_06", pos: [8.5, 1.5], ori: 3 },
    ],
    art: {
        floor: [
            { sprite: "map-bunker-chrys-compartment-floor-02a.img", pos: [0, -2.75], scale: 0.5 },
            { sprite: "map-bunker-chrys-compartment-floor-02c.img", pos: [0, 9.75], scale: 0.5 },
        ],
        ceiling: [
            { sprite: "map-bunker-chrys-compartment-ceiling-02a.img", pos: [0, 8.5], scale: 1, tint: 0x5e574b },
            { sprite: "map-bunker-chrys-compartment-ceiling-02b.img", pos: [0, -2.5], scale: 1, tint: 0x5e574b },
        ],
    },
}, {
    bunker_chrys_compartment_02b: {},
});

export const BunkerChrysCompartment03 = defineBuilding({
    zIdx: 2,
    map: { display: false, color: 0x665a4e, scale: 1 },
    rooms: [
        { rect: [-10, -15, 10, 13], surface: "bunker", zoom: false },
        { rect: [-10, 7, 10, 15], surface: "grass", zoom: false },
        { rect: [-10, -6, -4, 0], surface: "grass", zoom: false },
        { rect: [6, -6, 10, 0], surface: "grass", zoom: false },
    ],
    zoom: { outMargin: null },
    zoomRegions: [
        { in: [-10, -13, 10, 13] },
    ],
    walls: [
        { family: "metal_wall_ext_thicker", from: [-7.5, -10.5], to: [-7.5, -5.5] },
        { family: "metal_wall_ext_thicker", from: [7.5, -10.5], to: [7.5, -5.5] },
        { family: "metal_wall_ext_thicker", from: [-13, -7], to: [-9, -7] },
        { family: "metal_wall_ext_thicker", from: [9, -7], to: [13, -7] },
        { family: "metal_wall_ext_thicker", from: [-11.5, -5.5], to: [-11.5, 14.5] },
        { family: "metal_wall_ext_thicker", from: [11.5, -5.5], to: [11.5, 14.5] },
        { family: "metal_wall_ext_thicker", from: [-10, 13], to: [10, 13] },
    ],
    objs: [
        { type: "case_06", pos: [0, 4.75], scale: 0.9, slot: "case_06" },
        { type: "crate_01", pos: [3, 0.5], scale: 0.9 },
        { type: "crate_01", pos: [-3, 0.5], scale: 0.9 },
        { type: "wheel_03", pos: [0, 9.1], mounted: true },
        { type: "wheel_03", pos: [-7.6, 1], ori: 1, mounted: true },
        { type: "wheel_03", pos: [7.6, 1], ori: 3, mounted: true, slot: "wheel_03" },
        { type: "loot_tier_chrys_03", pos: [0, -5.5], slot: "loot_tier_chrys_03" },
    ],
    art: {
        floor: [
            { sprite: "map-bunker-chrys-compartment-floor-03a.img", pos: [0, 0], scale: 0.5 },
        ],
        ceiling: [
            {
                sprite: "map-bunker-chrys-compartment-ceiling-03a.img",
                pos: [0, -9.5],
                scale: 1,
                tint: 0x5e574b,
                rot: 0,
            },
            { sprite: "map-bunker-chrys-compartment-ceiling-03b.img", pos: [0, 3], scale: 1, tint: 0x5e574b, rot: 0 },
        ],
    },
}, {
    bunker_chrys_compartment_03: {},
    bunker_chrys_compartment_03b: {
        slots: { "case_06": "crate_01", "wheel_03": "wheel_02", "loot_tier_chrys_03": "case_05" },
    },
});

export const BunkerStructure08 = defineStructure({
    ori: 0,
    bounds: [[-10, -10, 20, 20]],
    layers: [
        { type: "bunker_chrys_01", pos: [0, 0] },
        { type: "bunker_chrys_sublevel_01", pos: [0, 0] },
    ],
    stairs: [
        { rect: [-1.5, -2.6, 1.5, 2.6], down: "south" },
    ],
    mask: [[-4.5, -21.75, 25.5, -2.75], [25.55, -15, 54.45, 55]],
}, {
    bunker_structure_08: {},
    bunker_structure_08b: { swap: { bunker_chrys_sublevel_01: "bunker_chrys_sublevel_01b" } },
});
