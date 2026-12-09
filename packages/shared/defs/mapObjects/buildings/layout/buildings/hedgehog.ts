import { defineBuilding } from "../layout.ts";

export const Hedgehog01 = defineBuilding({
    map: { display: false, color: 0x665a4e, scale: 1 },
    terrain: { grass: false, beach: true },
    rooms: [],
    zoom: { outMargin: null },
    walls: [],
    objs: [
        { type: "hedgehog_wall", pos: [0, 0], ori: 1 },
        { type: "hedgehog_wall", pos: [0, 0] },
    ],
    art: {
        floor: [
            { sprite: "map-hedgehog-01.img", scale: 0.5 },
        ],
        ceiling: [],
    },
}, {
    hedgehog_01: {},
});
