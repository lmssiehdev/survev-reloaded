import { defineBuilding } from "../layout.ts";

export const Teahouse01 = defineBuilding({
    map: { display: true },
    mapShapes: [
        { rect: [-14, -9, 14, 9], color: 0x465164 },
        { rect: [-7.5, -3.75, 7.5, 3.75], color: 0x586881 },
        { rect: [7, -11.65, 11, -8.65], color: 0x70390b },
        { rect: [-11, 8.65, -7, 11.65], color: 0x70390b },
    ],
    rooms: [
        { rect: [-14, -9, 14, 9], surface: "shack", zoom: false },
        { rect: [7, -11.65, 11, -8.65], surface: "shack", zoom: false },
        { rect: [-11, 8.65, -7, 11.65], surface: "shack", zoom: false },
    ],
    zoom: { outMargin: null },
    zoomRegions: [
        { in: [-12, -7, 12, 7], out: [-14, -9, 14, 9] },
    ],
    walls: [
        {
            family: "teahouse_wall_int",
            from: [11.5, -7],
            to: [11.5, 7],
            windows: [{ at: 1.5, type: "teahouse_window_open_01", ori: 0, offset: 0.25, draw: "under" }],
        },
        { family: "teahouse_wall_int", from: [-7, 6.5], to: [11, 6.5] },
        {
            family: "teahouse_wall_int",
            from: [-11, -6.5],
            to: [7, -6.5],
            windows: [{ at: -6.5, type: "teahouse_window_open_01", ori: 1, offset: -0.25, draw: "under" }],
        },
        { family: "teahouse_wall_int", from: [-11.5, -7], to: [-11.5, 7] },
    ],
    objs: [
        { type: "teahouse_door_01", pos: [-7, 6.5], ori: 1 },
        { type: "teahouse_door_01", pos: [7, -6.5], ori: 3 },
        { type: "pot_03", pos: [9.5, 4.5] },
        { type: "pot_03", pos: [-9.5, -1.5] },
        { type: "pot_03", pos: [-9.5, -4.5] },
        { type: "case_06", pos: [0, 0] },
    ],
    art: {
        floor: [
            { sprite: "map-building-teahouse-floor-01.img", pos: [0, 0], scale: 0.5 },
            { sprite: "map-building-teahouse-floor-02.img", pos: [9, -10.25], scale: 0.5 },
            { sprite: "map-building-teahouse-floor-02.img", pos: [-9, 10.25], scale: 0.5, rot: 2 },
        ],
        ceiling: [
            { sprite: "map-building-teahouse-ceiling-01.img", scale: 0.5 },
        ],
    },
    ceiling: {
        vision: { width: 4 },
        destroy: {
            wallCount: 3,
            particle: "teahouseBreak",
            particleCount: 25,
            residue: "map-building-teahouse-res-01.img",
        },
    },
}, {
    teahouse_01: {},
    teahouse_01x: {
        ceilingImgs: [{ sprite: "map-snow-04.img", pos: [4, 0.5], scale: 1, rot: 0 }, {
            sprite: "map-snow-06.img",
            pos: [11.75, -5],
            scale: 0.75,
            rot: 1,
        }, { sprite: "map-snow-06.img", pos: [-11.75, 5], scale: 0.75, rot: 3 }],
    },
});
