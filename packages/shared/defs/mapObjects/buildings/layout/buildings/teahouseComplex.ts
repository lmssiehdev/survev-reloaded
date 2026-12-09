import { defineBuilding, pick } from "../layout.ts";

export const TeahouseComplex01s = defineBuilding({
    map: { display: true },
    mapShapes: [],
    groundPatches: [
        { rect: [-21, -15, 21, 15], color: 0x5c910a, roughness: 0.05, offsetDist: 0.25 },
    ],
    rooms: [],
    zoom: { outMargin: null },
    bounds: [[-24, -18, 24, 18]],
    walls: [],
    objs: [
        { type: "teahouse_01", pos: [0, 0] },
        { type: "barrel_02", pos: [12, 11] },
        { type: "barrel_02", pos: [-16, -6] },
        { type: "tree_07sp", pos: [-3, 12], scale: 0.9 },
        { type: "tree_07sp", pos: [-15, 12], scale: 0.9 },
        { type: pick({ tree_08sp: 2, "": 1 }), pos: [-10, -13] },
        { type: pick({ tree_08sp: 2, "": 1 }), pos: [-17.5, 2.5], scale: 1.2 },
        { type: pick({ tree_08sp: 2, "": 1 }), pos: [18, -6.5] },
        { type: pick({ tree_08sp: 2, "": 1 }), pos: [17.5, 5], scale: 1.2 },
        { type: "tree_07sp", pos: [3, -12], scale: 0.9 },
        { type: "tree_07sp", pos: [15, -12], scale: 0.9 },
    ],
    art: {
        floor: [],
        ceiling: [],
    },
}, {
    teahouse_complex_01s: {},
});

export const TeahouseComplex01cb = defineBuilding({
    map: { display: true },
    mapShapes: [],
    groundPatches: [
        { rect: [-21, -15, 21, 15], color: 0x414c58, roughness: 0.05, offsetDist: 0.25 },
    ],
    rooms: [],
    zoom: { outMargin: null },
    bounds: [[-24, -18, 24, 18]],
    walls: [],
    objs: [
        { type: "teahouse_01", pos: [0, 0] },
        { type: "barrel_02", pos: [12, 11] },
        { type: "barrel_02", pos: [-16, -6] },
        { type: "tree_01cb", pos: [-3, 12], scale: 0.9 },
        { type: "tree_01cb", pos: [-15, 12], scale: 0.9 },
        { type: "tree_01cb", pos: [-10, -13] },
        { type: "tree_01cb", pos: [-17.5, 2.5], scale: 1.2 },
        { type: "tree_01cb", pos: [18, -6.5] },
        { type: "tree_01cb", pos: [17.5, 5], scale: 1.2 },
        { type: "tree_01cb", pos: [3, -12], scale: 0.9 },
        { type: "tree_01cb", pos: [15, -12], scale: 0.9 },
    ],
    art: {
        floor: [],
        ceiling: [],
    },
}, {
    teahouse_complex_01cb: {},
});

export const TeahouseComplex01x = defineBuilding({
    map: { display: true },
    mapShapes: [],
    groundPatches: [
        { rect: [-21, -15, 21, 15], color: 0x9e9e9e, roughness: 0.05, offsetDist: 0.25 },
    ],
    rooms: [],
    zoom: { outMargin: null },
    bounds: [[-24, -18, 24, 18]],
    walls: [],
    objs: [
        { type: "teahouse_01x", pos: [0, 0] },
        { type: "barrel_02", pos: [12, 11] },
        { type: "barrel_02", pos: [-16, -6] },
        { type: "tree_10", pos: [-3, 12], scale: 0.9 },
        { type: "tree_10", pos: [-15, 12], scale: 0.9 },
        { type: "tree_10", pos: [-10, -13] },
        { type: "tree_10", pos: [-17.5, 2.5], scale: 1.2 },
        { type: "tree_10", pos: [18, -6.5] },
        { type: "tree_10", pos: [17.5, 5], scale: 1.2 },
        { type: "tree_10", pos: [3, -12], scale: 0.9 },
        { type: "tree_10", pos: [15, -12], scale: 0.9 },
    ],
    art: {
        floor: [],
        ceiling: [],
    },
}, {
    teahouse_complex_01x: {},
});

export const TeahouseComplex01su = defineBuilding({
    map: { display: true },
    mapShapes: [],
    groundPatches: [
        { rect: [-21, -15, 21, 15], color: 0x629522, roughness: 0.05, offsetDist: 0.25 },
    ],
    rooms: [],
    zoom: { outMargin: null },
    bounds: [[-24, -18, 24, 18]],
    walls: [],
    objs: [
        { type: "teahouse_01", pos: [0, 0] },
        { type: "barrel_02", pos: [12, 11] },
        { type: "barrel_02", pos: [-16, -6] },
        { type: "tree_08su", pos: [-3, 12], scale: 0.9 },
        { type: "tree_08su", pos: [-15, 12], scale: 0.9 },
        { type: "tree_08su", pos: [-10, -13] },
        { type: "tree_08su", pos: [-17.5, 2.5], scale: 1.2 },
        { type: "tree_08su", pos: [18, -6.5] },
        { type: "tree_08su", pos: [17.5, 5], scale: 1.2 },
        { type: "tree_08su", pos: [3, -12], scale: 0.9 },
        { type: "tree_08su", pos: [15, -12], scale: 0.9 },
    ],
    art: {
        floor: [],
        ceiling: [],
    },
}, {
    teahouse_complex_01su: {},
});
