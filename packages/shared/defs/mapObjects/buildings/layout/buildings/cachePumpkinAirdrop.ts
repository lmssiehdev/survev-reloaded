import { defineBuilding } from "../layout.ts";

export const CachePumpkinAirdrop02 = defineBuilding({
    map: { display: true, displayType: "stone_01" },
    ori: 0,
    rooms: [],
    zoom: { outMargin: null },
    walls: [],
    objs: [
        { type: "crate_11h", pos: [0, 0] },
        { type: "decal_light_01", pos: [0, 0], scale: 1.5, inheritOri: false },
    ],
    art: {
        floor: [
            { sprite: "", scale: 0.5 },
        ],
        ceiling: [],
    },
}, {
    cache_pumpkin_airdrop_02: {},
});
