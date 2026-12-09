import { defineBuilding } from "../layout.ts";

export const SavannahPatch01 = defineBuilding({
    map: { display: true },
    mapShapes: [],
    groundPatches: [
        { rect: [3, 11, 13, 19], color: 0xc7a726, roughness: 0.1, offsetDist: 0.5 },
        { rect: [-13, -15, 1, -9], color: 0xc7a726, roughness: 0.1, offsetDist: 0.5 },
        { rect: [-21, 4, -15, 12], color: 0xc7a726, roughness: 0.1, offsetDist: 0.5 },
        { rect: [13, -14, 19, -2], color: 0xc7a726, roughness: 0.1, offsetDist: 0.5 },
        { rect: [-16, -12, 16, 12], color: 0xebc634, roughness: 0.1, offsetDist: 0.5 },
    ],
    terrain: { grass: true, beach: false, spawnPriority: 1 },
    rooms: [
        { rect: [-16, -12, 16, 12], surface: "grass", data: { isBright: true }, zoom: false },
    ],
    zoom: { outMargin: null },
    bounds: [[-20, -16, 20, 16]],
    walls: [],
    objs: [
        { type: "crate_21", pos: [0, 0], inheritOri: false },
        { type: "tree_12", pos: [-13, 5.5], scale: 1.1 },
        { type: "tree_12", pos: [10.5, -5], scale: 0.9 },
        { type: "tree_01sv", pos: [7, 10] },
        { type: "bush_01sv", pos: [-8, -10] },
    ],
    art: {
        floor: [],
        ceiling: [],
    },
}, {
    savannah_patch_01: {},
});
