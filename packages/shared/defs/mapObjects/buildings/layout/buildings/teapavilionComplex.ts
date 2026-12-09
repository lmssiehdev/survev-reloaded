import { defineBuilding, pick } from "../layout.ts";

export const Teapavilion01 = defineBuilding({
    map: { display: true },
    mapShapes: [
        { rect: [-9, -9, 9, 9], color: 0xa11210 },
        { rect: [-3.5, -3.5, 3.5, 3.5], color: 0xff3e3b },
        { rect: [-2, -11.65, 2, -8.65], color: 0x70390b },
    ],
    ori: 0,
    rooms: [
        { rect: [-9, -9, 9, 9], surface: "shack", zoom: false },
        { rect: [-2, -11.65, 2, -8.65], surface: "shack", zoom: false },
    ],
    zoom: { outMargin: null },
    zoomRegions: [
        { in: [-7, -7, 7, 7], out: [-9, -9, 9, 9] },
    ],
    bounds: [[-11, -11, 11, 11], [-4, -32, 4, -8]],
    walls: [
        { family: "teahouse_wall_int", from: [-6, 6.5], to: [6, 6.5] },
        { family: "teahouse_wall_int", from: [6.5, -6], to: [6.5, 7] },
        { family: "teahouse_wall_int", from: [-6.5, -6], to: [-6.5, 7] },
        {
            family: "teahouse_wall_int",
            from: [-7, -6.5],
            to: [7, -6.5],
            doors: [{ from: -2, to: 2, type: "teahouse_door_01" }],
        },
    ],
    objs: [
        { type: "pot_03", pos: [4.5, 4.5] },
        { type: "pot_03", pos: [-4.5, 4.5] },
        { type: "loot_tier_airdrop_armor", pos: [0, 0] },
    ],
    art: {
        floor: [
            { sprite: "map-building-pavilion-floor-01.img", pos: [0, 0], scale: 0.5 },
            { sprite: "map-building-teahouse-floor-02.img", pos: [0, -10.25], scale: 0.5 },
        ],
        ceiling: [
            { sprite: "map-building-pavilion-ceiling-01.img", scale: 0.5 },
        ],
    },
    ceiling: {
        vision: { width: 4 },
        destroy: {
            wallCount: 3,
            particle: "teapavilionBreak",
            particleCount: 15,
            residue: "map-building-pavilion-res-01.img",
        },
    },
}, {
    teapavilion_01: {},
});

export const TeapavilionComplex01 = defineBuilding({
    map: { display: true },
    mapShapes: [],
    groundPatches: [
        { rect: [-12.5, -12.5, 12.5, 12.5], color: 0x5c910a, roughness: 0.1, offsetDist: 0.25 },
    ],
    terrain: { grass: true },
    ori: 0,
    rooms: [],
    zoom: { outMargin: null },
    bounds: [[-14, -14, 14, 14], [-4, -32, 4, -8]],
    walls: [],
    objs: [
        { type: "teapavilion_01", pos: [0, 0] },
        { type: "barrel_02", pos: [11, -4] },
        { type: pick({ tree_07sp: 2, "": 1 }), pos: [-3, 12], scale: 0.9 },
        { type: pick({ tree_07sp: 2, "": 1 }), pos: [-12, -6], scale: 0.9 },
        { type: pick({ tree_08sp: 2, "": 1 }), pos: [-12.5, 9] },
        { type: pick({ tree_07sp: 2, "": 1 }), pos: [12, 4], scale: 0.9 },
    ],
    art: {
        floor: [],
        ceiling: [],
    },
}, {
    teapavilion_complex_01: {},
});
