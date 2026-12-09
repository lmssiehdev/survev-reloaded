import { defineBuilding, pick } from "../layout.ts";

export const KopjeBrush01 = defineBuilding({
    map: { display: true },
    mapShapes: [],
    groundPatches: [],
    rooms: [],
    zoom: { outMargin: null },
    bounds: [[-18, -18, 18, 18]],
    walls: [],
    objs: [
        { type: pick({ loot_tier_1: 1, loot_tier_2: 1, loot_tier_surviv: 1 }), pos: [0, 0] },
        { type: pick({ brush_01sv: 5, brush_02sv: 5, "": 1 }), pos: [0, 0], scale: 1.5 },
        { type: pick({ brush_01sv: 5, brush_02sv: 5, "": 1 }), pos: [1, 6], scale: 1.5 },
        { type: pick({ brush_01sv: 5, brush_02sv: 5, "": 1 }), pos: [-4, 3], scale: 1.5 },
        { type: pick({ brush_01sv: 5, brush_02sv: 5, "": 1 }), pos: [-5, -2], scale: 1.5 },
        { type: pick({ brush_01sv: 5, brush_02sv: 5, "": 1 }), pos: [2.5, -5], scale: 1.5 },
        { type: pick({ brush_01sv: 5, brush_02sv: 5, "": 1 }), pos: [-1, -8], scale: 1.5 },
    ],
    art: {
        floor: [],
        ceiling: [],
    },
}, {
    kopje_brush_01: {},
});

export const KopjePatch01 = defineBuilding({
    map: { display: true },
    mapShapes: [],
    groundPatches: [
        { rect: [-40, -30, 40, 30], color: 0x7a9e19, roughness: 0.2, offsetDist: 3 },
        { rect: [-16, -12, 16, 12], color: 0x597312, roughness: 0.2, offsetDist: 1 },
    ],
    terrain: { grass: true, beach: false, spawnPriority: 2 },
    rooms: [],
    zoom: { outMargin: null },
    bounds: [[-45, -35, 45, 35]],
    walls: [],
    objs: [
        { type: "crate_21", pos: [-2.5, 0], inheritOri: false },
        { type: "crate_21", pos: [2.5, 0], inheritOri: false },
        { type: "crate_01", pos: [0, 5], inheritOri: false },
        { type: "crate_01", pos: [0, -5], inheritOri: false },
        { type: pick({ crate_01: 3, "": 1 }), pos: [-39.5, 30.5], scale: 0.95, inheritOri: false },
        { type: pick({ crate_01: 3, "": 1 }), pos: [-41.5, 26], scale: 0.95, inheritOri: false },
        { type: pick({ crate_01: 3, "": 1 }), pos: [39.5, -30.5], scale: 0.95, inheritOri: false },
        { type: pick({ crate_01: 3, "": 1 }), pos: [41.5, -26], scale: 0.95, inheritOri: false },
        { type: "tree_12", pos: [34, 22.5], scale: 1.05 },
        { type: "tree_12", pos: [-34.5, -23], scale: 0.95 },
        { type: "tree_12", pos: [22.5, -14], scale: 0.95 },
        { type: "tree_01sv", pos: [21.5, -3] },
        { type: "tree_01sv", pos: [11, -15] },
        { type: "tree_01sv", pos: [-19, 2] },
        { type: "tree_01sv", pos: [-10, 13] },
        { type: "stone_07", pos: [-20, 12] },
        { type: "stone_07", pos: [15.5, 10], ori: 1 },
        { type: "stone_07", pos: [-13.5, -12.5], ori: 2 },
        { type: "kopje_brush_01", pos: [-40, -9] },
        { type: "kopje_brush_01", pos: [-40, 6], ori: 2 },
        { type: "kopje_brush_01", pos: [40, -9] },
        { type: "kopje_brush_01", pos: [40, 6] },
        { type: "kopje_brush_01", pos: [0, 28], ori: 1 },
        { type: "kopje_brush_01", pos: [0, -28], ori: 3 },
    ],
    art: {
        floor: [],
        ceiling: [],
    },
}, {
    kopje_patch_01: {},
});
