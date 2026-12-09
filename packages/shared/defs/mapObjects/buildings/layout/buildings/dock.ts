import { defineBuilding, pick } from "../layout.ts";

export const Dock01 = defineBuilding({
    zIdx: 1,
    map: { display: true },
    mapShapes: [
        { rect: [0.10000000000000009, -10.25, 4.9, 10.25], color: 0x873b16 },
        { rect: [-5.050000000000001, 5.25, 0.1499999999999999, 10.25], color: 0x873b16 },
    ],
    terrain: { grass: true, beach: false, bridge: { nearbyWidthMult: 0.75 } },
    bridge: { land: [[0, -12, 5, -9]], water: [[-5.5, 4.25, 5.5, 11.25]] },
    rooms: [
        { rect: [0.10000000000000009, -10.25, 4.9, 10.25], surface: "shack", zoom: false },
        { rect: [-5.050000000000001, 5.25, 0.1499999999999999, 10.25], surface: "shack", zoom: false },
    ],
    zoom: { outMargin: null },
    walls: [],
    objs: [
        { type: "bollard_01", pos: [-4.25, 7.75], ori: 2, scale: 0.8 },
        { type: pick({ barrel_01: 1, crate_01: 1 }), pos: [3, 8.25], scale: 0.75 },
    ],
    art: {
        floor: [
            { sprite: "map-building-dock-floor-01a.img", pos: [-2.5, 7.85], scale: 0.5 },
            { sprite: "map-building-dock-floor-01b.img", pos: [2.5, 0], scale: 0.5 },
        ],
        ceiling: [],
    },
}, {
    dock_01: {},
});
