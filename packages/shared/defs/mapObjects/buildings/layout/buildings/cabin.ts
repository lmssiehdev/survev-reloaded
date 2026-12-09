import { defineBuilding, pick } from "../layout.ts";

export const Cabin01 = defineBuilding({
    zIdx: 1,
    map: { display: true },
    mapShapes: [
        { rect: [-18, -11.5, 18, 12.5], color: 0x3a5618 },
        { rect: [-17, -15, 17, -11], color: 0x612d10 },
    ],
    terrain: { grass: true, beach: false, riverShore: true, nearbyRiver: { radMin: 0.75, radMax: 1.5, facingOri: 1 } },
    rooms: [
        { rect: [-18, -15.5, 18, 12.5], surface: "house", zoom: false },
        { rect: [1, -16.5, 7, -11.5], surface: "asphalt", zoom: false },
        { rect: [-6, 12.5, -2, 14.5], surface: "asphalt", zoom: false },
    ],
    zoom: { outMargin: null },
    zoomRegions: [
        { in: [-19, -11.5, 19, 12.5], out: [-21, -13.5, 21, 14.5] },
        { in: [1, -15, 7, -11] },
    ],
    walls: [
        {
            family: "brick_wall_ext",
            from: [-18, 12],
            to: [18, 12],
            doors: [{ from: -2, to: -6, offset: 0.25 }],
            windows: [{ at: 11.5, ori: 1, offset: 0.25 }],
        },
        {
            family: "brick_wall_ext",
            from: [-18.5, -11.5],
            to: [-18.5, 12.5],
            windows: [{ at: -4, ori: 0, offset: -0.25 }, { at: 5, ori: 0, offset: -0.25 }],
        },
        {
            family: "brick_wall_ext",
            from: [-18, -11],
            to: [18, -11],
            doors: [{ from: 2, to: 6, offset: -0.25 }],
            windows: [{ at: -11.5, ori: 1, offset: -0.25 }],
        },
        {
            family: "brick_wall_ext",
            from: [18.5, -11.5],
            to: [18.5, 12.5],
            windows: [{ at: -4, ori: 0, offset: 0.25 }],
        },
        { family: "cabin_wall_int", from: [-10.5, 6.5], to: [-10.5, 11.5] },
        { family: "cabin_wall_int", from: [-18, 2], to: [-8, 2] },
        { family: "cabin_wall_int", from: [-3.5, -10.5], to: [-3.5, 2.5] },
    ],
    objs: [
        { type: "house_door_01", pos: [-10.5, 2.5] },
        { type: "house_door_01", pos: [-4, 2], ori: 1 },
        { type: pick({ toilet_01: 5, toilet_02: 1 }), pos: [-16, 9] },
        { type: "stand_01", pos: [-12.5, 9.5] },
        { type: pick({ drawers_01: 7, drawers_02: 1 }), pos: [-15, 0] },
        { type: "pot_01", pos: [-16, -8.5] },
        { type: "bed_lg_01", pos: [-7, -6.75], ori: 2 },
        {
            type: pick({ gun_mount_01: 50, gun_mount_05: 50, gun_mount_04: 10, gun_mount_02: 10, gun_mount_03: 1 }),
            pos: [4, 10.65],
            slot: "gun_mount_01",
        },
        { type: "table_01", pos: [4, 6.5] },
        { type: "stove_01", pos: [13, 2], ori: 3 },
        { type: "woodpile_01", pos: [13, -3] },
        { type: "pot_01", pos: [16, 9.5] },
        { type: "pot_01", pos: [16, -8.5] },
        { type: "", pos: [-1, -13.5], scale: 0.9, slot: "cache_pumpkin_02" },
    ],
    art: {
        floor: [
            { sprite: "map-building-cabin-floor.img", pos: [0, -1], scale: 0.5 },
        ],
        ceiling: [
            { sprite: "map-building-cabin-ceiling-01a.img", pos: [0, 0.5], scale: 0.667 },
            { sprite: "map-building-cabin-ceiling-01b.img", pos: [4, -13], scale: 0.667 },
            { sprite: "map-chimney-01.img", pos: [13, 2], scale: 0.5, removeOnDamaged: true },
        ],
    },
    ceiling: { vision: { dist: 5.5, width: 2.75, linger: 0.5, fadeRate: 6 }, damage: { obstacleCount: 1 } },
    emitters: [
        { type: "cabin_smoke_parent", rot: 0, scale: 1, layer: 0, parentToCeiling: true, pos: [0, 0] },
    ],
}, {
    cabin_01: {},
    cabin_02: { slots: { "gun_mount_01": "gun_mount_02", "cache_pumpkin_02": "cache_pumpkin_02" } },
});

export const Cabin01x = defineBuilding({
    zIdx: 1,
    map: { display: true },
    mapShapes: [
        { rect: [-18, -11.5, 18, 12.5], color: 0x3a5618 },
        { rect: [-17, -15, 17, -11], color: 0x612d10 },
    ],
    terrain: { grass: true, beach: false, riverShore: true, nearbyRiver: { radMin: 0.75, radMax: 1.5, facingOri: 1 } },
    rooms: [
        { rect: [-18, -15.5, 18, 12.5], surface: "house", zoom: false },
        { rect: [1, -16.5, 7, -11.5], surface: "asphalt", zoom: false },
        { rect: [-6, 12.5, -2, 14.5], surface: "asphalt", zoom: false },
    ],
    zoom: { outMargin: null },
    zoomRegions: [
        { in: [-19, -11.5, 19, 12.5], out: [-21, -13.5, 21, 14.5] },
        { in: [1, -15, 7, -11] },
    ],
    walls: [
        {
            family: "brick_wall_ext",
            from: [-18, 12],
            to: [18, 12],
            doors: [{ from: -2, to: -6, offset: 0.25 }],
            windows: [{ at: 11.5, ori: 1, offset: 0.25 }],
        },
        {
            family: "brick_wall_ext",
            from: [-18.5, -11.5],
            to: [-18.5, 12.5],
            windows: [{ at: -4, ori: 0, offset: -0.25 }, { at: 5, ori: 0, offset: -0.25 }],
        },
        {
            family: "brick_wall_ext",
            from: [-18, -11],
            to: [18, -11],
            doors: [{ from: 2, to: 6, offset: -0.25 }],
            windows: [{ at: -11.5, ori: 1, offset: -0.25 }],
        },
        {
            family: "brick_wall_ext",
            from: [18.5, -11.5],
            to: [18.5, 12.5],
            windows: [{ at: -4, ori: 0, offset: 0.25 }],
        },
        { family: "cabin_wall_int", from: [-10.5, 6.5], to: [-10.5, 11.5] },
        { family: "cabin_wall_int", from: [-18, 2], to: [-8, 2] },
        { family: "cabin_wall_int", from: [-3.5, -10.5], to: [-3.5, 2.5] },
    ],
    objs: [
        { type: "house_door_01", pos: [-10.5, 2.5] },
        { type: "house_door_01", pos: [-4, 2], ori: 1 },
        { type: pick({ toilet_01: 5, toilet_02: 1 }), pos: [-16, 9] },
        { type: "stand_01", pos: [-12.5, 9.5] },
        { type: pick({ drawers_01: 7, drawers_02: 1 }), pos: [-15, 0] },
        { type: "pot_01", pos: [-16, -8.5] },
        { type: "bed_lg_01", pos: [-7, -6.75], ori: 2 },
        {
            type: pick({ gun_mount_01: 50, gun_mount_05: 50, gun_mount_04: 10, gun_mount_02: 10, gun_mount_03: 1 }),
            pos: [4, 10.65],
        },
        { type: "table_01", pos: [4, 6.5] },
        { type: "stove_01", pos: [13, 2], ori: 3 },
        { type: "woodpile_01", pos: [13, -3] },
        { type: "pot_01", pos: [16, 9.5] },
        { type: "pot_01", pos: [16, -8.5] },
        { type: "", pos: [-1, -13.5], scale: 0.9 },
    ],
    art: {
        floor: [
            { sprite: "map-building-cabin-floor.img", pos: [0, -1], scale: 0.5 },
        ],
        ceiling: [
            { sprite: "map-building-cabin-ceiling-01a.img", pos: [0, 0.5], scale: 0.667 },
            { sprite: "map-building-cabin-ceiling-01b.img", pos: [4, -13], scale: 0.667 },
            { sprite: "map-snow-01.img", pos: [-13, 6], scale: 0.5, rot: 1 },
            { sprite: "map-snow-02.img", pos: [-3.5, -6.25], scale: 0.5, rot: 1 },
            { sprite: "map-snow-03.img", pos: [10.75, 8.25], scale: 0.5, rot: 0 },
            { sprite: "map-chimney-01.img", pos: [13, 2], scale: 0.5, removeOnDamaged: true },
        ],
    },
    ceiling: { vision: { dist: 5.5, width: 2.75, linger: 0.5, fadeRate: 6 }, damage: { obstacleCount: 1 } },
    emitters: [
        { type: "cabin_smoke_parent", rot: 0, scale: 1, layer: 0, parentToCeiling: true, pos: [0, 0] },
    ],
}, {
    cabin_01x: {},
});
