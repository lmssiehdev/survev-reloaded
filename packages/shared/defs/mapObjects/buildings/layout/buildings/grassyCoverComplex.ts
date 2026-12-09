import { defineBuilding, pick } from "../layout.ts";

export const GrassyCoverComplex01 = defineBuilding({
    map: { display: true },
    mapShapes: [],
    groundPatches: [],
    rooms: [],
    zoom: { outMargin: null },
    bounds: [[-30, -10, 30, 10]],
    walls: [],
    objs: [
        { type: pick({ grassy_cover_01: 1, grassy_cover_02: 1, grassy_cover_03: 1 }), pos: [0, 0] },
        { type: pick({ grassy_cover_01: 1, grassy_cover_02: 1, grassy_cover_03: 1 }), pos: [-15, 0] },
        { type: pick({ grassy_cover_01: 1, grassy_cover_02: 1, grassy_cover_03: 1 }), pos: [15, 0] },
    ],
    art: {
        floor: [],
        ceiling: [],
    },
}, {
    grassy_cover_complex_01: {},
});
