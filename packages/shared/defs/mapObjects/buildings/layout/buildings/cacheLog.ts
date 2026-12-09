import { defineBuilding } from "../layout.ts";

export const CacheLog13 = defineBuilding({
    map: { display: true, displayType: "crate_01" },
    terrain: { grass: false, beach: true },
    ori: 0,
    rooms: [],
    zoom: { outMargin: null },
    walls: [],
    objs: [
        { type: "crate_01", pos: [0, 0] },
        { type: "recorder_13", pos: [0, 0], inheritOri: false },
    ],
    art: {
        floor: [
            { sprite: "", scale: 0.5 },
        ],
        ceiling: [],
    },
}, {
    cache_log_13: {},
});
