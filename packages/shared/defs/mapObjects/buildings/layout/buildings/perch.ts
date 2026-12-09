import { defineBuilding } from "../layout.ts";

export const Perch01 = defineBuilding({
    zIdx: 1,
    map: { display: true, color: 0x1d3900, scale: 1 },
    rooms: [
        { rect: [-4.25, -5, 4.25, 5], surface: "shack", zoom: false },
        { rect: [3.75, -2, 6.25, 2], surface: "shack", zoom: false },
        { rect: [-6.25, -2, -3.75, 2], surface: "shack", zoom: false },
    ],
    zoom: { outMargin: null },
    bounds: [[-7, -8, 7, 8]],
    walls: [
        { family: "barn_wall_int", from: [3.5, -4], to: [3.5, 4], gaps: [[-2, 2]] },
        { family: "barn_wall_int", from: [-3.5, -4], to: [-3.5, 4], gaps: [[-2, 2]] },
        {
            family: "barn_wall_int",
            from: [-4, -4.5],
            to: [4, -4.5],
            windows: [{ at: 0, type: "house_window_broken_01", ori: 1, offset: -0.25 }],
        },
        {
            family: "barn_wall_int",
            from: [-4, 4.5],
            to: [4, 4.5],
            windows: [{ at: 0, type: "house_window_broken_01", ori: 1, offset: 0.25 }],
        },
    ],
    objs: [
        { type: "loot_tier_1", pos: [0, 0] },
    ],
    art: {
        floor: [
            { sprite: "map-building-perch-floor.img", pos: [0, 0], scale: 0.5 },
        ],
        ceiling: [
            { sprite: "map-building-perch-ceiling.img", scale: 0.5 },
        ],
    },
    ceiling: {
        destroy: { wallCount: 5, particleCount: 15, particle: "shackGreenBreak", residue: "map-perch-res-01.img" },
    },
}, {
    perch_01: {},
});
