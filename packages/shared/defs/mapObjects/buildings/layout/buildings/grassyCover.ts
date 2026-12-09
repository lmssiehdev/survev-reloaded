import { defineBuilding } from "../layout.ts";

export const GrassyCover01 = defineBuilding({
    map: { display: true },
    mapShapes: [],
    groundPatches: [
        { rect: [-8, -8, 8, 8], color: 0x75721e, roughness: 0.1, offsetDist: 0.2 },
    ],
    rooms: [],
    zoom: { outMargin: null },
    bounds: [[-10, -10, 10, 10]],
    walls: [],
    objs: [
        { type: "loot_tier_1", pos: [0, 0] },
        { type: "grassy_wall_8", pos: [0, 4.75], ori: 1, slot: "grassy_wall_8" },
        { type: "grassy_wall_8", pos: [0, -4.75], ori: 3, slot: "grassy_wall_8" },
        { type: "grassy_wall_3", pos: [0, 3], slot: "grassy_wall_3" },
        { type: "grassy_wall_3", pos: [0, -3], ori: 2, slot: "grassy_wall_3" },
    ],
    art: {
        floor: [],
        ceiling: [],
    },
}, {
    grassy_cover_01: {},
    grassy_cover_02: {
        slots: { "grassy_wall_3": "" },
        objs: [{ type: "grassy_wall_3", pos: [-3.5, 3] }, { type: "grassy_wall_3", pos: [3.5, -3], ori: 2 }],
    },
    grassy_cover_03: {
        slots: { "grassy_wall_8": "", "grassy_wall_3": "" },
        objs: [{ type: "grassy_wall_8", pos: [-5, 1.5] }, { type: "grassy_wall_8", pos: [1, -4.75], ori: 3 }, {
            type: "grassy_wall_3",
            pos: [-3.25, 5],
            ori: 1,
        }, { type: "grassy_wall_3", pos: [4.5, -3], ori: 2 }],
    },
});
