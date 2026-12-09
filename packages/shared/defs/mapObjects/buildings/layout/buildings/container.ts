import { defineBuilding, pick } from "../layout.ts";

export const Container01 = defineBuilding({
    zIdx: 1,
    map: { display: true, color: 0x29414e, scale: 1 },
    terrain: { grass: true, beach: true, riverShore: true },
    rooms: [
        { rect: [-2.5, -8, 2.5, 8], surface: "container", zoom: false },
    ],
    zoom: { outMargin: null },
    zoomRegions: [
        { in: [-2.5, -3.25, 2.5, 7.75], out: [-2.5, -9.25, 2.5, 8.25] },
    ],
    walls: [],
    objs: [
        { type: "container_wall_top", pos: [0, 7.95] },
        { type: "container_wall_side", pos: [2.35, 2.1] },
        { type: "container_wall_side", pos: [-2.35, 2.1] },
        { type: "loot_tier_2", pos: [0, 3.25] },
        { type: pick({ loot_tier_1: 2, "": 1 }), pos: [0, 0.05] },
    ],
    art: {
        floor: [
            { sprite: "map-building-container-floor-01.img", scale: 0.5, tint: 0x29414e },
        ],
        ceiling: [
            { sprite: "map-building-container-ceiling-01.img", scale: 0.5, tint: 0x29414e },
        ],
    },
}, {
    container_01: {},
    container_01x: { ceilingImgs: [{ sprite: "map-snow-05.img", pos: [0, 3], scale: 0.6, rot: 0 }] },
});

export const Container02 = defineBuilding({
    zIdx: 1,
    map: { display: true, color: 0x29414e, scale: 1 },
    terrain: { grass: true, beach: true, riverShore: true },
    rooms: [
        { rect: [-2.5, -8, 2.5, 8], surface: "container", zoom: false },
    ],
    zoom: { outMargin: null },
    zoomRegions: [
        { in: [-2.5, -3.25, 2.5, 7.75], out: [-2.5, -9.25, 2.5, 8.25] },
    ],
    walls: [],
    objs: [
        { type: "container_wall_top", pos: [0, 7.95] },
        { type: "container_wall_side", pos: [2.35, 2.1] },
        { type: "container_wall_side", pos: [-2.35, 2.1] },
        { type: "loot_tier_2", pos: [0, 3.25] },
        { type: pick({ loot_tier_1: 2, "": 1 }), pos: [0, 0.05] },
    ],
    art: {
        floor: [
            { sprite: "map-building-container-floor-01.img", scale: 0.5, tint: 0x29414e },
        ],
        ceiling: [
            { sprite: "map-building-container-ceiling-02.img", scale: 0.5, tint: 0x29414e },
        ],
    },
}, {
    container_02: {},
});

export const Container03 = defineBuilding({
    zIdx: 1,
    map: { display: true, color: 0x29414e, scale: 1 },
    terrain: { grass: true, beach: true, riverShore: true },
    rooms: [
        { rect: [-2.5, -8, 2.5, 8], surface: "container", zoom: false },
    ],
    zoom: { outMargin: null },
    zoomRegions: [
        { in: [-2.5, -3.25, 2.5, 7.75], out: [-2.5, -9.25, 2.5, 8.25] },
    ],
    walls: [],
    objs: [
        { type: "container_wall_top", pos: [0, 7.95] },
        { type: "container_wall_side", pos: [2.35, 2.1] },
        { type: "container_wall_side", pos: [-2.35, 2.1] },
        { type: "loot_tier_2", pos: [0, 3.25] },
        { type: pick({ loot_tier_1: 2, "": 1 }), pos: [0, 0.05] },
    ],
    art: {
        floor: [
            { sprite: "map-building-container-floor-01.img", scale: 0.5, tint: 0x29414e },
        ],
        ceiling: [
            { sprite: "map-building-container-ceiling-03.img", scale: 0.5, tint: 0x29414e },
        ],
    },
}, {
    container_03: {},
});

export const Container04 = defineBuilding({
    zIdx: 1,
    map: { display: true, color: 0x29414e, scale: 1 },
    terrain: { grass: true, beach: true, riverShore: true },
    rooms: [
        { rect: [-2.5, -11, 2.5, 11], surface: "container", zoom: false },
    ],
    zoom: { outMargin: null },
    zoomRegions: [
        { in: [-2.5, -5.75, 2.5, 5.75], out: [-2.5, -11, 2.5, 11] },
    ],
    walls: [],
    objs: [
        { type: "container_wall_side_open", pos: [2.35, 0] },
        { type: "container_wall_side_open", pos: [-2.35, 0] },
        { type: "loot_tier_2", pos: [0, -0.05] },
        { type: pick({ loot_tier_1: 1, "": 1 }), pos: [0, 0.05] },
    ],
    art: {
        floor: [
            { sprite: "map-building-container-open-floor.img", scale: 0.5, tint: 0x365567 },
        ],
        ceiling: [
            { sprite: "map-building-container-open-ceiling-01.img", scale: 0.5, tint: 0x365567 },
        ],
    },
}, {
    container_04: {},
});
