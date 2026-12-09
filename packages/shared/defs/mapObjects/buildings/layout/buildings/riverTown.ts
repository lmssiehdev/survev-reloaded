// Ported from the old defs by `bun building port river_town_01 river_town_02 statue_structure_01 statue_structure_02 statue_structure_03 statue_building_03 statue_underground_03 statue_structure_04 statue_building_04 statue_underground_04`.
import { defineBuilding, pick } from "../layout.ts";
import { defineStructure } from "../structure.ts";

export const RiverTown01 = defineBuilding({
    map: { display: true },
    mapShapes: [
        { rect: [40.75, -54, 100.75, 55], color: 0x3a3a3a },
        { rect: [54.5, 54, 100.5, 74], color: 0x3a3a3a },
        { rect: [100.5, -54, 121.5, -5], color: 0x3a3a3a },
        { rect: [45.6, -4.4, 54.4, 4.4], color: 0x575757 },
    ],
    groundPatches: [
        { rect: [-120, -6, 80, 6], color: 0x653313, roughness: 0.05, offsetDist: 1 },
        { rect: [-73, 1, -69, 19], color: 0x653313, roughness: 0, offsetDist: 1 },
        { rect: [-59, -19, -55, -1], color: 0x653313, roughness: 0, offsetDist: 1 },
        { rect: [-115, 23.75, -103, 36.25], color: 0x324319, roughness: 0.05, offsetDist: 0.5 },
        { rect: [-88, -19, -84, -1], color: 0x653313, roughness: 0, offsetDist: 1 },
        { rect: [99, 13.25, 113, 25.75], color: 0x324319, roughness: 0.05, offsetDist: 0.5 },
    ],
    terrain: { bridge: { nearbyWidthMult: 1 }, spawnPriority: 100 },
    bridge: {
        land: [[-47, -10, -35, 10], [35, -10, 47, 10], [41, -54, 121, 54], [55, 54, 101, 74], [-112, -46, -40, 2], [
            -99,
            -3,
            -45,
            47,
        ]],
        water: [[-5, -5, 5, 5]],
    },
    rooms: [
        { rect: [0, 0, 0, 0], surface: "grass", zoom: false },
        { rect: [40.75, -54, 100.75, 55], surface: "asphalt", zoom: false },
        { rect: [54.5, 54, 100.5, 74], surface: "asphalt", zoom: false },
        { rect: [100.5, -54, 121.5, -5], surface: "asphalt", zoom: false },
    ],
    zoom: { outMargin: null },
    bounds: [
        [40, -56, 102, 56],
        [53, 55, 101, 75],
        [102, -56, 122, -4],
        [98, 12.25, 114, 26.75],
        [-98, 17, -44, 47],
        [-79, 10, -63, 22],
        [-115, -53, -35, -15],
        [-62, -21, -52, 1],
        [-91, -21, -81, 1],
        [-121, -8, 79, 8],
        [-116, 22.75, -102, 37.25],
        [-40, -15, 40, 15],
    ],
    walls: [],
    objs: [
        { type: "bridge_xlg_structure_01", pos: [0, 0] },
        { type: "barn_01", pos: [-71, 30], ori: 2 },
        { type: "house_red_01", pos: [-56, -30] },
        { type: "house_red_02", pos: [-96, -30] },
        { type: "sandbags_02", pos: [-68, 2] },
        { type: pick({ crate_02: 1, crate_01: 3 }), pos: [-85, 1], inheritOri: false },
        { type: pick({ crate_02: 1, crate_01: 3 }), pos: [-90, -1], inheritOri: false },
        { type: "crate_02f", pos: [-106.5, 32.25], inheritOri: false },
        { type: "crate_01", pos: [-111.25, 32.25] },
        { type: "crate_01", pos: [-108, 27.25] },
        { type: "statue_structure_01", pos: [-50, 0] },
        { type: pick({ container_01: 1, container_02: 1, container_03: 1 }), pos: [45, 36], ori: 2 },
        { type: pick({ container_01: 1, container_02: 1, container_03: 1 }), pos: [51, 36], ori: 2 },
        { type: "shack_02", pos: [47, 20] },
        { type: "warehouse_02", pos: [78, 40], ori: 1 },
        { type: pick({ container_01: 1, container_02: 1, container_03: 1 }), pos: [95, 44] },
        { type: "statue_structure_02", pos: [50, 0], ori: 2 },
        { type: "crate_01", pos: [74.5, -0.5], inheritOri: false },
        { type: "crate_01", pos: [79.5, 0.25], inheritOri: false },
        { type: "crate_01", pos: [106, 22], inheritOri: false },
        { type: "crate_01", pos: [104.5, 17.25], inheritOri: false },
        { type: "crate_22", pos: [109.25, 17.25], inheritOri: false },
        { type: pick({ container_01: 1, container_02: 1, container_03: 1 }), pos: [85, -13], ori: 1 },
        { type: pick({ container_01: 1, container_02: 1, container_03: 1 }), pos: [45, -36] },
        { type: "shack_02", pos: [47, -20], ori: 2 },
        { type: "warehouse_02", pos: [86, -30] },
        { type: pick({ container_01: 1, container_02: 1, container_03: 1 }), pos: [72, -47], ori: 1 },
    ],
    art: {
        floor: [
            { sprite: "map-complex-warehouse-floor-04.img", pos: [81, 10], scale: 1 },
        ],
        ceiling: [],
    },
    goreRegion: [-125, -60, 125, 80],
}, {
    river_town_01: {},
});

export const RiverTown02 = defineBuilding({
    map: { display: true },
    mapShapes: [],
    groundPatches: [
        { rect: [-75, -6, 65, 6], color: 0x924514, roughness: 0.05, offsetDist: 1 },
        { rect: [-73, 1, -69, 19], color: 0x924514, roughness: 0.05, offsetDist: 1 },
        { rect: [-86.5, 11, -65.5, 27], color: 0x924514, roughness: 0.1, offsetDist: 1 },
        { rect: [-59, -19, -55, -1], color: 0x924514, roughness: 0.05, offsetDist: 1 },
        { rect: [-74.5, -27.5, -51.5, -10.5], color: 0x924514, roughness: 0.1, offsetDist: 1 },
        { rect: [-14, -10, 14, 10], color: 0x804018, roughness: 0.3, offsetDist: 1 },
        { rect: [-9, -22, 9, 22], color: 0x804018, roughness: 0.3, offsetDist: 1 },
        { rect: [-4, -33, 4, 33], color: 0x804018, roughness: 0.3, offsetDist: 1 },
        { rect: [39, -22, 83, 16], color: 0x3a3a3a, roughness: 0.15, offsetDist: 1 },
        { rect: [39.25, -48, 50.75, -20], color: 0x3a3a3a, roughness: 0.15, offsetDist: 1 },
        { rect: [65, -13.75, 73, -6.25], color: 0xdfa757, roughness: 0.2, offsetDist: 1 },
    ],
    oris: [0, 1],
    rooms: [
        { rect: [0, 0, 0, 0], surface: "grass", zoom: false },
        { rect: [39, -22, 83, 16], surface: "asphalt", zoom: false },
        { rect: [39.25, -48, 50.75, -20], surface: "asphalt", zoom: false },
    ],
    zoom: { outMargin: null },
    bounds: [
        [37, -24, 85, 18],
        [40, -50, 52, -22],
        [-95, -8, -41, 8],
        [-14, -14, 14, 14],
        [-84, 28, -76, 36],
        [-21, 10.5, -11, 15.5],
        [11, -15.5, 21, -10.5],
        [-79, 17, -74, 22],
        [-64.5, -20.5, -59.5, -15.5],
    ],
    walls: [],
    objs: [
        { type: "stone_06", pos: [-16, 13], inheritOri: true },
        { type: "stone_06", pos: [16, -13], inheritOri: true },
        { type: "sandbags_02", pos: [-68, 2] },
        { type: pick({ crate_02: 1, crate_01: 4 }), pos: [-85, 1], inheritOri: false },
        { type: pick({ crate_02: 1, crate_01: 4 }), pos: [-90, -1], inheritOri: false },
        { type: "statue_structure_03", pos: [-50, 0] },
        { type: "barrel_01", pos: [-80, 32], inheritOri: false },
        { type: pick({ crate_02: 1, crate_01: 4 }), pos: [-76.5, 19.5], inheritOri: false },
        { type: pick({ crate_02: 1, crate_01: 4 }), pos: [-62, -18], inheritOri: false },
        { type: "statue_structure_04", pos: [50, 0], ori: 2 },
        { type: "tree_06", pos: [69, -10], inheritOri: false },
        { type: "crate_01", pos: [74.5, -0.5], inheritOri: false },
        { type: "crate_01", pos: [79.5, 0.25], inheritOri: false },
        { type: pick({ container_01: 1, container_02: 1, container_03: 1 }), pos: [45, -36] },
        { type: "tree_05c", pos: [0, 2], scale: 2, inheritOri: false },
        { type: "case_05", pos: [0, -2], inheritOri: true },
    ],
    art: {
        floor: [
            { sprite: "map-complex-warehouse-floor-05.img", pos: [81, 10], scale: 1 },
        ],
        ceiling: [],
    },
}, {
    river_town_02: {},
});

// Statues stand on top of everything around them; ori stays fixed whatever way the town faces.
export const StatueStructure = defineBuilding({
    terrain: {},
    ori: 0,
    rooms: [],
    zoom: { outMargin: null },
    walls: [],
    objs: [
        { type: "statue_01", pos: [0, 0] },
        { type: "statue_top_01", pos: [0, 0], slot: "top" },
    ],
    art: {
        floor: [
            { sprite: "", scale: 0.5 },
        ],
        ceiling: [],
    },
}, {
    statue_structure_01: {},
    statue_structure_02: { slots: { top: "statue_top_02" } },
});

// A statue in a metal booth with stairs down to a small chamber holding one crate.
export const StatueBuilding = defineBuilding({
    zIdx: 2,
    terrain: {},
    ori: 0,
    rooms: [
        { rect: [-3.75, -2, 2.75, 2], surface: "container", zoom: false },
    ],
    zoom: { outMargin: null },
    walls: [
        { family: "metal_wall_ext_short", from: [2.2, -3], to: [2.2, 3] },
        { family: "metal_wall_ext_short", from: [-4.5, 2.5], to: [2.5, 2.5] },
        { family: "metal_wall_ext_short", from: [-4.5, -2.5], to: [2.5, -2.5] },
    ],
    objs: [
        { type: "statue_03", pos: [-1, 0], mounted: true, slot: "statue" },
    ],
    art: {
        floor: [
            { sprite: "map-bunker-generic-floor-01.img", pos: [0, 0], scale: 0.5, rot: 3 },
        ],
        ceiling: [],
    },
}, {
    statue_building_03: {},
    statue_building_04: { slots: { statue: "statue_04" } },
});

export const StatueUnderground = defineBuilding({
    zIdx: 0,
    map: { display: false, color: 0x665a4e, scale: 1 },
    rooms: [
        { rect: [2.5, -3, 10.5, 3], surface: "bunker" },
    ],
    zoom: { outMargin: null },
    walls: [
        { family: "concrete_wall_ext", from: [-4, -3], to: [-4, 3] },
        { family: "metal_wall_ext_thicker", from: [-4.5, 3.5], to: [10.5, 3.5] },
        { family: "metal_wall_ext_thicker", from: [-4.5, -3.5], to: [10.5, -3.5] },
        { family: "metal_wall_ext_thicker", from: [12, -5], to: [12, 5] },
    ],
    objs: [
        { type: "crate_02d", pos: [8.5, 0], scale: 0.75, inheritOri: false, slot: "crate" },
    ],
    art: {
        floor: [
            { sprite: "map-bunker-statue-chamber-floor-01.img", pos: [3.5, 0], scale: 0.5, rot: 3 },
        ],
        ceiling: [
            { sprite: "", scale: 1 },
        ],
    },
    ceiling: { vision: { dist: 5, width: 3 } },
}, {
    statue_underground_03: {},
    statue_underground_04: { slots: { crate: "crate_22d" } },
});

export const StatueWithChamber = defineStructure({
    bounds: [[-7.5, -7.5, 7.5, 17.5]],
    layers: [
        { type: "statue_building_03", pos: [0, 0] },
        { type: "statue_underground_03", pos: [0, 0] },
    ],
    stairs: [
        { rect: [-3.6, -2, 1.6, 2], down: "east" },
    ],
    // 1.7000000000000002: the old def computed it (3.6 - 1.9); kept so hitboxes match exactly.
    mask: [[1.7000000000000002, -4, 9.7, 4]],
}, {
    statue_structure_03: {},
    statue_structure_04: {
        swap: { statue_building_03: "statue_building_04", statue_underground_03: "statue_underground_04" },
    },
});
