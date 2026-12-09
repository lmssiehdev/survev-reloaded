import { defineBuilding, pick } from "../layout.ts";

export const Camp01 = defineBuilding({
    map: { display: true },
    mapShapes: [],
    groundPatches: [
        { rect: [4.75, 4.5, 16.25, 15.5], color: 0x9e9e9e, roughness: 0.1, offsetDist: 0 },
        { rect: [-7.25, -19.5, 5.25, -10.5], color: 0x9e9e9e, roughness: 0.1, offsetDist: 0 },
    ],
    rooms: [],
    zoom: { outMargin: null },
    zoomRegions: [
        { in: [-15, -15, 15, 15], noZoom: true },
    ],
    bounds: [{ type: 0, pos: { x: 0, y: 0 }, rad: 22.5 }],
    walls: [],
    objs: [
        { type: pick({ barrel_01: 1, crate_03: 1 }), pos: [3, -16.75], inheritOri: false },
        { type: pick({ bush_01: 3, cache_06: 1 }), pos: [-14, -6] },
        { type: "campfire_01", pos: [0, 0] },
        { type: "crate_01", pos: [8, 12], inheritOri: false },
        { type: "crate_01", pos: [13, 10], inheritOri: false },
        { type: "crate_03x", pos: [8.5, 7.5], inheritOri: false },
        { type: pick({ tree_09: 3, tree_02: 6, tree_02h: 1 }), pos: [-13.5, 7.5], inheritOri: false },
        { type: "tree_09", pos: [-7.5, -1.5] },
        { type: "tree_10", pos: [14, -6], scale: 1.1, slot: "tree_10" },
        { type: "tree_10", pos: [-9, 12.5], slot: "tree_10" },
        { type: "woodpile_03", pos: [-1, -13] },
        { type: "woodpile_03", pos: [-3, -17] },
    ],
    art: {
        floor: [],
        ceiling: [],
    },
    emitters: [
        { type: "campfire_smoke", rot: 0, scale: 1, layer: 0, parentToCeiling: true, pos: [0, 0] },
    ],
    healRegions: [{ rect: { type: 0, pos: { x: 0, y: 0 }, rad: 15 }, healRate: 2 }],
}, {
    camp_01: {},
    camp_01w: { slots: { "tree_10": pick({ tree_07: 1, tree_08: 1 }) } },
});
