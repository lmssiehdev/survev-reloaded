import { defineBuilding } from "../layout.ts";

export const CachePumpkin01 = defineBuilding({
    map: { display: true, displayType: "stone_01" },
    ori: 0,
    rooms: [],
    zoom: { outMargin: null },
    walls: [],
    objs: [
        { type: "pumpkin_01", pos: [0, 0], slot: "pumpkin_01" },
        { type: "decal_light_01", pos: [0, 0], scale: 1.5, inheritOri: false, slot: "decal_light_01" },
    ],
    art: {
        floor: [
            { sprite: "", scale: 0.5 },
        ],
        ceiling: [],
    },
}, {
    cache_pumpkin_01: {},
    cache_pumpkin_02: { slots: { "pumpkin_01": "pumpkin_02" } },
    cache_pumpkin_03: { slots: { "pumpkin_01": "pumpkin_03", "decal_light_01": "decal_light_04" } },
});
