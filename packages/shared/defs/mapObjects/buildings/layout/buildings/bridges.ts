// Ported from the old defs by `bun building port bridge_md_structure_01 bridge_md_01 bridge_md_under_01 bridge_lg_structure_01 bridge_lg_01 bridge_lg_01x bridge_lg_under_01 bridge_xlg_structure_01 bridge_xlg_01 bridge_xlg_under_01`.
import { defineBuilding, pick } from "../layout.ts";
import { defineStructure } from "../structure.ts";

export const BridgeMdStructure01 = defineStructure({
    terrain: { bridge: { nearbyWidthMult: 8 } },
    bounds: [[-23, -7, 23, 7]],
    layers: [
        { type: "bridge_md_01", pos: [0, 0] },
        { type: "bridge_md_under_01", pos: [0, 0], underground: false },
    ],
    stairs: [
        { rect: [-5.5, -6, 5.5, -3.5], down: "north", lootOnly: true },
        { rect: [-5.5, 3.5, 5.5, 6], down: "south", lootOnly: true },
    ],
    mask: [[-6.5, -3.6, 6.5, 3.6]],
    bridge: { land: [[-18.5, -5, -12.5, 5], [12.5, -5, 18.5, 5]] },
}, {
    bridge_md_structure_01: {},
});

export const BridgeMd01 = defineBuilding({
    zIdx: 1,
    map: { display: true },
    mapShapes: [
        { rect: [-14, -3.5, 14, 3.5], color: 0x8e3f18 },
    ],
    rooms: [
        { rect: [-13.5, -3.5, 13.5, 3.5], surface: "shack", zoom: false },
    ],
    zoom: { outMargin: null },
    walls: [
        { family: "bridge_rail", from: [-14, 3], to: [14, 3] },
        { family: "bridge_rail", from: [-14, -3], to: [14, -3] },
    ],
    objs: [
        { type: "brick_wall_ext_3_0_low", pos: [-6, 4.25] },
        { type: "brick_wall_ext_3_0_low", pos: [6, 4.25] },
        { type: "brick_wall_ext_3_0_low", pos: [-6, -4.25] },
        { type: "brick_wall_ext_3_0_low", pos: [6, -4.25] },
        { type: pick({ loot_tier_1: 1, loot_tier_2: 1 }), pos: [0, 0] },
    ],
    art: {
        floor: [
            { sprite: "map-building-bridge-md-floor.img", scale: 0.5 },
        ],
        ceiling: [],
    },
}, {
    bridge_md_01: {},
});

export const BridgeMdUnder01 = defineBuilding({
    zIdx: 0,
    map: { display: false },
    rooms: [],
    zoom: { outMargin: null },
    walls: [
        { family: "brick_wall_ext", from: [-6, -5.75], to: [-6, 5.75] },
        { family: "brick_wall_ext", from: [6, -5.75], to: [6, 5.75] },
    ],
    objs: [],
    art: {
        floor: [],
        ceiling: [],
    },
    ceiling: { vision: { dist: 5.5, width: 2.75, linger: 0.5, fadeRate: 6 } },
}, {
    bridge_md_under_01: {},
});

export const BridgeLgStructure01 = defineStructure({
    terrain: { bridge: { nearbyWidthMult: 5 } },
    layers: [
        { type: "bridge_lg_01", pos: [0, 0] },
        { type: "bridge_lg_under_01", pos: [0, 0], underground: false },
    ],
    stairs: [
        { rect: [-11.5, -11, 11.5, -8], down: "north", lootOnly: true },
        { rect: [-11.5, 8, 11.5, 11], down: "south", lootOnly: true },
    ],
    mask: [[-12, -8, 12, 8]],
    bridge: { land: [[-40, -9, -28, 9], [28, -9, 40, 9]] },
}, {
    bridge_lg_structure_01: {},
});

export const BridgeLg01 = defineBuilding({
    zIdx: 1,
    map: { display: true },
    mapShapes: [
        { rect: [-31.5, -8, 31.5, 8], color: 0x4f4f4f },
        { rect: [-16.5, -11, -11.5, -8], color: 0x373737 },
        { rect: [11.5, -11, 16.5, -8], color: 0x373737 },
        { rect: [-16.5, 8, -11.5, 11], color: 0x373737 },
        { rect: [11.5, 8, 16.5, 11], color: 0x373737 },
    ],
    rooms: [
        { rect: [-31.5, -8, 31.5, 8], surface: "asphalt", zoom: false },
    ],
    zoom: { outMargin: null },
    zoomRegions: [
        { in: [-16.5, -7, 16.5, 7] },
    ],
    walls: [
        { family: "concrete_wall_ext", from: [-11.5, 7.5], to: [11.5, 7.5], gaps: [[-6.5, -3.5], [3.5, 6.5]] },
        { family: "concrete_wall_ext", from: [-11.5, -7.5], to: [11.5, -7.5], gaps: [[-6.5, -3.5], [3.5, 6.5]] },
    ],
    objs: [
        { type: "bridge_rail_12", pos: [-22.5, 7.5], ori: 1, mounted: true },
        { type: "bridge_rail_12", pos: [-22.5, -7.5], ori: 1, mounted: true },
        { type: "bridge_rail_12", pos: [22.5, 7.5], ori: 1, mounted: true },
        { type: "bridge_rail_12", pos: [22.5, -7.5], ori: 1, mounted: true },
        { type: "concrete_wall_column_5x4", pos: [-14, -9] },
        { type: "concrete_wall_column_5x4", pos: [-14, 9] },
        { type: "concrete_wall_column_5x4", pos: [14, -9] },
        { type: "concrete_wall_column_5x4", pos: [14, 9] },
        { type: "bridge_rail_3", pos: [-5, 7.5], ori: 1, mounted: true },
        { type: "bridge_rail_3", pos: [-5, -7.5], ori: 1, mounted: true },
        { type: "bridge_rail_3", pos: [5, 7.5], ori: 1, mounted: true },
        { type: "bridge_rail_3", pos: [5, -7.5], ori: 1, mounted: true },
        { type: pick({ loot_tier_1: 2, "": 1 }), pos: [-22, 0] },
        { type: pick({ loot_tier_1: 2, "": 1 }), pos: [22, 0] },
        { type: "sandbags_01", pos: [-14, 2.75], ori: 1 },
        { type: "barrel_01", pos: [-10, 5], scale: 0.9 },
        { type: "crate_01", pos: [0, 4.5], ignoreMapSpawnReplacement: true },
        { type: "crate_01", pos: [0, -4.5], ignoreMapSpawnReplacement: true },
        { type: "barrel_01", pos: [10, -5], scale: 0.9 },
        { type: "sandbags_01", pos: [14, -2.75], ori: 1 },
    ],
    art: {
        floor: [
            { sprite: "map-building-bridge-lg-floor.img", pos: [-15.75, 0], scale: 0.5 },
            { sprite: "map-building-bridge-lg-floor.img", pos: [15.75, 0], scale: 0.5, rot: 2, mirrorY: true },
        ],
        ceiling: [
            { sprite: "map-building-bridge-lg-ceiling.img", scale: 0.5 },
        ],
    },
    ceiling: { vision: { dist: 10 } },
}, {
    bridge_lg_01: {},
    bridge_lg_01x: {
        ceilingImgs: [
            { sprite: "map-snow-03.img", pos: [-10, -4], scale: 0.4, rot: 0 },
            { sprite: "map-snow-07.img", pos: [8, 4], scale: 0.4, rot: 0 },
            { sprite: "map-snow-06.img", pos: [15, -5.25], scale: 0.667, rot: 1 },
            { sprite: "map-snow-06.img", pos: [-15, 5.25], scale: 0.667, rot: 3 },
        ],
    },
});

export const BridgeLgUnder01 = defineBuilding({
    zIdx: 0,
    map: { display: false },
    rooms: [],
    zoom: { outMargin: null },
    walls: [],
    objs: [
        { type: "bridge_lg_under_column", pos: [-14, 0] },
        { type: "bridge_lg_under_column", pos: [14, 0] },
    ],
    art: {
        floor: [],
        ceiling: [],
    },
    ceiling: { vision: { dist: 5.5, width: 2.75, linger: 0.5, fadeRate: 6 } },
}, {
    bridge_lg_under_01: {},
});

export const BridgeXlgStructure01 = defineStructure({
    terrain: { bridge: { nearbyWidthMult: 5 } },
    layers: [
        { type: "bridge_xlg_01", pos: [0, 0] },
        { type: "bridge_xlg_under_01", pos: [0, 0], underground: false },
    ],
    stairs: [
        { rect: [-11.5, -15, 11.5, -12], down: "north", lootOnly: true },
        { rect: [-11.5, 12, 11.5, 15], down: "south", lootOnly: true },
    ],
    mask: [[-12, -12, 12, 12]],
    bridge: { land: [[-46, -10, -36, 10], [36, -10, 46, 10]], water: [[-5, -5, 5, 5]] },
}, {
    bridge_xlg_structure_01: {},
});

export const BridgeXlg01 = defineBuilding({
    zIdx: 1,
    map: { display: true },
    mapShapes: [
        { rect: [-38.5, -12, 38.5, 12], color: 0x2c292c },
        { rect: [-19, -14.5, -13, -11.5], color: 0x373737 },
        { rect: [13, -14.5, 19, -11.5], color: 0x373737 },
        { rect: [-19, 11.5, -13, 14.5], color: 0x373737 },
        { rect: [13, 11.5, 19, 14.5], color: 0x373737 },
    ],
    rooms: [
        { rect: [-38.5, -12, 38.5, 12], surface: "asphalt", zoom: false },
    ],
    zoom: { outMargin: null },
    walls: [
        { family: "bridge_rail", from: [-36, 11.5], to: [-16, 11.5] },
        { family: "bridge_rail", from: [16, 11.5], to: [36, 11.5] },
        { family: "bridge_rail", from: [-36, -11.5], to: [-16, -11.5] },
        { family: "bridge_rail", from: [16, -11.5], to: [36, -11.5] },
        { family: "concrete_wall_ext", from: [-11.5, 11.5], to: [11.5, 11.5], gaps: [[-6.5, -3.5], [3.5, 6.5]] },
        { family: "concrete_wall_ext", from: [-11.5, -11.5], to: [11.5, -11.5], gaps: [[-6.5, -3.5], [3.5, 6.5]] },
    ],
    objs: [
        { type: "concrete_wall_column_9x4", pos: [-16, -13] },
        { type: "concrete_wall_column_9x4", pos: [-16, 13] },
        { type: "concrete_wall_column_9x4", pos: [16, -13] },
        { type: "concrete_wall_column_9x4", pos: [16, 13] },
        { type: "bridge_rail_3", pos: [-5, 11.5], ori: 1, mounted: true },
        { type: "bridge_rail_3", pos: [-5, -11.5], ori: 1, mounted: true },
        { type: "bridge_rail_3", pos: [5, 11.5], ori: 1, mounted: true },
        { type: "bridge_rail_3", pos: [5, -11.5], ori: 1, mounted: true },
        { type: "loot_tier_1", pos: [-25, 3] },
        { type: "loot_tier_1", pos: [25, 3] },
        { type: "sandbags_01", pos: [-14, 6.5], ori: 1 },
        { type: "sandbags_01", pos: [-20, -8] },
        { type: "barrel_01", pos: [-14, -8], scale: 0.9 },
        { type: "crate_01", pos: [0, 2.5] },
        { type: "crate_01", pos: [0, -2.5] },
        { type: "crate_04", pos: [0, 7.5] },
        { type: "crate_04", pos: [0, -7.5] },
        { type: "crate_01", pos: [-5, 0] },
        { type: "crate_01", pos: [5, 0] },
        { type: "crate_01", pos: [-27, -8] },
        { type: "crate_01", pos: [27, -8] },
        { type: "sandbags_01", pos: [14, 6.5], ori: 1 },
        { type: "sandbags_01", pos: [20, -8] },
        { type: "barrel_01", pos: [14, -8], scale: 0.9 },
    ],
    art: {
        floor: [
            { sprite: "map-building-bridge-xlg-floor.img", scale: 0.5 },
        ],
        ceiling: [],
    },
}, {
    bridge_xlg_01: {},
});

export const BridgeXlgUnder01 = defineBuilding({
    zIdx: 0,
    map: { display: false },
    rooms: [],
    zoom: { outMargin: null },
    walls: [],
    objs: [
        { type: "bridge_xlg_under_column", pos: [-14, 0] },
        { type: "bridge_xlg_under_column", pos: [14, 0] },
    ],
    art: {
        floor: [],
        ceiling: [],
    },
    ceiling: { vision: { dist: 5.5, width: 2.75, linger: 0.5, fadeRate: 6 } },
}, {
    bridge_xlg_under_01: {},
});
