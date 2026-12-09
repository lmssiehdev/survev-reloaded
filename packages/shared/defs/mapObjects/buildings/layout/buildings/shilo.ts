import { defineBuilding } from "../layout.ts";

export const Shilo01 = defineBuilding({
    map: { display: true, color: 0x317120, scale: 1 },
    teamId: 2,
    rooms: [
        { rect: [-15, -12, 15, 12], surface: "shack", zoom: false },
    ],
    zoom: { outMargin: null },
    zoomRegions: [
        { in: [-14.5, -11.5, 14.5, 11.5], out: [-14.5, -11.5, 14.5, 11.5] },
    ],
    bounds: [[-17, -16, 17, 14]],
    walls: [
        { family: "metal_wall_ext", from: [-14, 11.5], to: [14, 11.5], windows: [{ at: 0, ori: 1, offset: 0.25 }] },
        { family: "metal_wall_ext", from: [-15, -11.5], to: [15, -11.5], gaps: [[-2, 2]] },
        { family: "metal_wall_ext", from: [-14.5, -11], to: [-14.5, 12] },
        { family: "metal_wall_ext", from: [14.5, -11], to: [14.5, 12] },
    ],
    objs: [
        { type: "silo_01po", pos: [0, 0] },
        { type: "house_door_01", pos: [-2, -12], ori: 3 },
    ],
    art: {
        floor: [
            { sprite: "map-building-shilo-floor-01.img", scale: 0.5 },
            { sprite: "map-building-porch-01.img", pos: [0, -13], scale: 0.5, rot: 2 },
        ],
        ceiling: [
            { sprite: "map-building-shilo-ceiling-01.img", scale: 0.5 },
        ],
    },
    ceiling: { vision: { width: 4 } },
}, {
    shilo_01: {},
});
