import { defineBuilding } from "../layout.ts";

export const Cache01 = defineBuilding({
    map: { display: true, displayType: "stone_01" },
    ori: 0,
    rooms: [],
    zoom: { outMargin: null },
    walls: [],
    objs: [
        { type: "stone_02", pos: [0, 0], slot: "stone_02" },
        { type: "decal_initiative_01", pos: [0, 0], inheritOri: false, slot: "decal_initiative_01" },
    ],
    art: {
        floor: [
            { sprite: "", scale: 0.5 },
        ],
        ceiling: [],
    },
}, {
    cache_01: {},
    cache_01sv: { slots: { "stone_02": "stone_02sv" } },
    cache_01w: { slots: { "stone_02": "stone_02w" } },
    cache_01bh: { slots: { "stone_02": "stone_02bh" } },
    cache_01f: { slots: { "stone_02": "stone_02f" } },
    cache_07bh: {
        slots: { "stone_02": "barrel_01bh", "decal_initiative_01": "" },
        objs: [{ type: "decal_initiative_01", pos: [0, 0] }],
    },
});

export const Cache01x = defineBuilding({
    map: { display: true, displayType: "stone_01x" },
    ori: 0,
    rooms: [],
    zoom: { outMargin: null },
    walls: [],
    objs: [
        { type: "stone_02x", pos: [0, 0] },
        { type: "decal_initiative_01", pos: [0, 0], inheritOri: false },
    ],
    art: {
        floor: [
            { sprite: "", scale: 0.5 },
        ],
        ceiling: [],
    },
}, {
    cache_01x: {},
});

export const Cache01cb = defineBuilding({
    map: { display: true, displayType: "stone_01cb" },
    ori: 0,
    rooms: [],
    zoom: { outMargin: null },
    walls: [],
    objs: [
        { type: "stone_02cb", pos: [0, 0] },
        { type: "decal_initiative_01", pos: [0, 0], inheritOri: false },
    ],
    art: {
        floor: [
            { sprite: "", scale: 0.5 },
        ],
        ceiling: [],
    },
}, {
    cache_01cb: {},
});

export const Cache02 = defineBuilding({
    map: { display: true, displayType: "tree_01" },
    ori: 0,
    rooms: [],
    zoom: { outMargin: null },
    walls: [],
    objs: [
        { type: "tree_03", pos: [0, 0], scale: 0.9 },
        { type: "decal_initiative_01", pos: [0, 0], scale: 1.2, inheritOri: false },
    ],
    art: {
        floor: [
            { sprite: "", scale: 0.5 },
        ],
        ceiling: [],
    },
}, {
    cache_02: {},
});

export const Cache02x = defineBuilding({
    map: { display: true, displayType: "tree_10" },
    ori: 0,
    rooms: [],
    zoom: { outMargin: null },
    walls: [],
    objs: [
        { type: "tree_03x", pos: [0, 0] },
        { type: "decal_initiative_01", pos: [0, 0], scale: 1.2, inheritOri: false },
    ],
    art: {
        floor: [
            { sprite: "", scale: 0.5 },
        ],
        ceiling: [],
    },
}, {
    cache_02x: {},
});

export const Cache02sv = defineBuilding({
    map: { display: true, displayType: "tree_03sv" },
    ori: 0,
    rooms: [],
    zoom: { outMargin: null },
    walls: [],
    objs: [
        { type: "tree_03sv", pos: [0, 0], scale: 0.9 },
        { type: "decal_initiative_01", pos: [0, 0], scale: 1.2, inheritOri: false },
    ],
    art: {
        floor: [
            { sprite: "", scale: 0.5 },
        ],
        ceiling: [],
    },
}, {
    cache_02sv: {},
});

export const Cache02w = defineBuilding({
    map: { display: true, displayType: "tree_07" },
    ori: 0,
    rooms: [],
    zoom: { outMargin: null },
    walls: [],
    objs: [
        { type: "tree_03w", pos: [0, 0], slot: "tree_03w" },
        { type: "decal_initiative_01", pos: [0, 0], scale: 1.2, inheritOri: false },
    ],
    art: {
        floor: [
            { sprite: "", scale: 0.5 },
        ],
        ceiling: [],
    },
}, {
    cache_02w: {},
    cache_02h: { slots: { "tree_03w": "tree_03h" } },
});

export const Cache02sp = defineBuilding({
    map: { display: true, displayType: "tree_07sp" },
    ori: 0,
    rooms: [],
    zoom: { outMargin: null },
    walls: [],
    objs: [
        { type: "tree_03sp", pos: [0, 0] },
        { type: "decal_initiative_01", pos: [0, 0], scale: 1.3, inheritOri: false },
    ],
    art: {
        floor: [
            { sprite: "", scale: 0.5 },
        ],
        ceiling: [],
    },
}, {
    cache_02sp: {},
});

export const Cache02su = defineBuilding({
    map: { display: true, displayType: "tree_07su" },
    ori: 0,
    rooms: [],
    zoom: { outMargin: null },
    walls: [],
    objs: [
        { type: "tree_03su", pos: [0, 0] },
        { type: "decal_initiative_01", pos: [0, 0], scale: 1.3, inheritOri: false },
    ],
    art: {
        floor: [
            { sprite: "", scale: 0.5 },
        ],
        ceiling: [],
    },
}, {
    cache_02su: {},
});

export const Cache02cb = defineBuilding({
    map: { display: true, displayType: "tree_01cb" },
    ori: 0,
    rooms: [],
    zoom: { outMargin: null },
    walls: [],
    objs: [
        { type: "tree_03cb", pos: [0, 0], scale: 1.3 },
        { type: "decal_initiative_01", pos: [0, 0], scale: 1.3, inheritOri: false },
    ],
    art: {
        floor: [
            { sprite: "", scale: 0.5 },
        ],
        ceiling: [],
    },
}, {
    cache_02cb: {},
});

export const Cache02d = defineBuilding({
    map: { display: true, displayType: "tree_06" },
    ori: 0,
    rooms: [],
    zoom: { outMargin: null },
    walls: [],
    objs: [
        { type: "tree_03d", pos: [0, 0] },
        { type: "decal_initiative_01", pos: [0, 0], scale: 1.2, inheritOri: false },
    ],
    art: {
        floor: [
            { sprite: "", scale: 0.5 },
        ],
        ceiling: [],
    },
}, {
    cache_02d: {},
});

export const Cache02f = defineBuilding({
    map: { display: true, displayType: "tree_08f" },
    ori: 0,
    rooms: [],
    zoom: { outMargin: null },
    walls: [],
    objs: [
        { type: "tree_03f", pos: [0, 0], scale: 1.2 },
        { type: "decal_initiative_01", pos: [0, 0], scale: 1.3, inheritOri: false },
    ],
    art: {
        floor: [
            { sprite: "", scale: 0.5 },
        ],
        ceiling: [],
    },
}, {
    cache_02f: {},
});

export const Cache02bh = defineBuilding({
    map: { display: true, displayType: "tree_14" },
    ori: 0,
    rooms: [],
    zoom: { outMargin: null },
    walls: [],
    objs: [
        { type: "tree_03bh", pos: [0, 0] },
        { type: "decal_initiative_01", pos: [0, 0], scale: 0.9, inheritOri: false },
    ],
    art: {
        floor: [
            { sprite: "", scale: 0.5 },
        ],
        ceiling: [],
    },
}, {
    cache_02bh: {},
});

export const Cache03 = defineBuilding({
    map: { display: true, displayType: "bush_06" },
    ori: 0,
    rooms: [],
    zoom: { outMargin: null },
    walls: [],
    objs: [
        { type: "bush_06", pos: [0, 0], slot: "bush_06" },
        { type: "loot_tier_leaf_pile", pos: [0, 0], inheritOri: false },
    ],
    art: {
        floor: [
            { sprite: "", scale: 0.5 },
        ],
        ceiling: [],
    },
}, {
    cache_03: {},
    cache_03tr: { slots: { "bush_06": "bush_06tr" } },
});

export const Cache04 = defineBuilding({
    map: { display: true, displayType: "stone_01" },
    terrain: { grass: false, beach: false, river: { centerWeight: 0.5 }, riverShore: false },
    ori: 0,
    rooms: [],
    zoom: { outMargin: null },
    walls: [],
    objs: [
        { type: "stone_08", pos: [0, 0], slot: "stone_08" },
        { type: "decal_caduceus_01", pos: [0, 0] },
    ],
    art: {
        floor: [
            { sprite: "", scale: 0.5 },
        ],
        ceiling: [],
    },
}, {
    cache_04: {},
    cache_04tr: { slots: { "stone_08": "stone_08tr" } },
    cache_04x: { slots: { "stone_08": "stone_08x" } },
    cache_04cb: { slots: { "stone_08": "stone_08cb" } },
});

export const Cache06 = defineBuilding({
    map: { display: true, displayType: "bush_07" },
    ori: 0,
    rooms: [],
    zoom: { outMargin: null },
    walls: [],
    objs: [
        { type: "bush_07", pos: [0, 0] },
        { type: "loot_tier_leaf_pile", pos: [0, 0], inheritOri: false },
    ],
    art: {
        floor: [
            { sprite: "", scale: 0.5 },
        ],
        ceiling: [],
    },
}, {
    cache_06: {},
});

export const Cache06bh = defineBuilding({
    map: { display: true, displayType: "bush_07x" },
    ori: 0,
    rooms: [],
    zoom: { outMargin: null },
    walls: [],
    objs: [
        { type: "bush_07x", pos: [0, 0] },
        { type: "loot_tier_leaf_pile", pos: [0, 0], inheritOri: false },
    ],
    art: {
        floor: [
            { sprite: "", scale: 0.5 },
        ],
        ceiling: [],
    },
}, {
    cache_06bh: {},
});

export const Cache07 = defineBuilding({
    map: { display: true, displayType: "barrel_01" },
    ori: 0,
    rooms: [],
    zoom: { outMargin: null },
    walls: [],
    objs: [
        { type: "barrel_01b", pos: [0, 0], slot: "barrel_01b" },
        { type: "decal_initiative_01", pos: [0, 0], scale: 1.1, inheritOri: false },
    ],
    art: {
        floor: [
            { sprite: "", scale: 0.5 },
        ],
        ceiling: [],
    },
}, {
    cache_07: {},
    cache_07w: { slots: { "barrel_01b": "barrel_01w" } },
    cache_07f: { slots: { "barrel_01b": "barrel_01f" } },
});

export const Cache06cb = defineBuilding({
    map: { display: true, displayType: "bush_07cb" },
    ori: 0,
    rooms: [],
    zoom: { outMargin: null },
    walls: [],
    objs: [
        { type: "bush_07cb", pos: [0, 0] },
        { type: "loot_tier_leaf_pile", pos: [0, 0], inheritOri: false },
    ],
    art: {
        floor: [
            { sprite: "", scale: 0.5 },
        ],
        ceiling: [],
    },
}, {
    cache_06cb: {},
});
