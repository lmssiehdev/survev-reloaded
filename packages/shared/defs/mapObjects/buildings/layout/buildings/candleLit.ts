import { defineBuilding } from "../layout.ts";

export const CandleLit01 = defineBuilding({
    map: { display: true, displayType: "stone_01" },
    ori: 0,
    rooms: [],
    zoom: { outMargin: null },
    walls: [],
    objs: [
        { type: "candle_01", pos: [0, 0] },
        { type: "decal_light_02", pos: [0, 0], inheritOri: false },
    ],
    art: {
        floor: [
            { sprite: "", scale: 0.5 },
        ],
        ceiling: [],
    },
}, {
    candle_lit_01: {},
});
