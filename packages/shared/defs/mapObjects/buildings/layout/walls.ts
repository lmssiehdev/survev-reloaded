import { collider } from "../../../../utils/collider.ts";
import { v2 } from "../../../../utils/v2.ts";
import type { Material } from "../../mapObjectHelpers.ts";
import { BuildingObjectDefs, createLowWall, createWall, wallImg } from "../../obstacles/buildingObjsDefs.ts";
import type { ObstacleDef } from "../../obstacles/obstacleDefs.ts";

/**
 * Walls of any length.
 *
 * A wall family is a material and a look; layouts ask for a family and a length,
 * and `<family>_<length>` (house_wall_int_5_5 = 5.5 long) is created the first time
 * a layout uses it. Every wall in the game comes from this table.
 */
interface WallFamily {
    /** Low walls (bridge rails) block movement but not bullets; their art is in the floor. */
    low?: { img: ObstacleDef["img"] };
    material?: Material;
    thickness: number;
    hitParticle?: string;
    explodeParticle?: string;
    explosion?: string;
    health?: number;
    height?: number;
    /** wallImg arguments after the sprite: tint, alpha, zIdx. */
    imgArgs?: [tint?: number, alpha?: number, zIdx?: number];
    /** Hand drawn art per length. Lengths without art get a generated sprite. */
    sprites?: Record<number, string>;
    /** Where one length differs from the rest of its family. */
    byLength?: Record<number, Partial<Omit<WallFamily, "low" | "material" | "thickness" | "sprites" | "byLength">>>;
}

export const WallFamilies: Record<string, WallFamily> = {
    bridge_rail: { low: { img: { sprite: "", scale: 0.5, alpha: 1, tint: 0x440000, zIdx: 10 } }, thickness: 0.8 },
    hut_wall_int: {
        thickness: 1,
        hitParticle: "tanChip",
        material: "wood",
        imgArgs: [0x465000],
        sprites: {
            4: "map-wall-04.img",
            5: "map-wall-05.img",
            6: "map-wall-06.img",
            7: "map-wall-07.img",
            10: "map-wall-10.img",
            12: "map-wall-12.img",
            14: "map-wall-14.img",
        },
    },
    workshop_wall_mid: { thickness: 14.5, material: "metal" },
    workshop_wall_room: { thickness: 8.5, material: "brick" },
    cobalt_wall_int: {
        thickness: 1.2,
        explosion: "explosion_cobalt",
        material: "cobalt",
        imgArgs: [0xffffff],
        sprites: { 4: "map-wall-04-cobalt.img" },
    },
    shack_wall_ext: {
        thickness: 1,
        hitParticle: "tanChip",
        material: "wood",
        imgArgs: [0xbf995f],
        sprites: {
            2: "map-wall-02.img",
            5: "map-wall-05.img",
            9: "map-wall-09.img",
            10: "map-wall-10.img",
            14: "map-wall-14.img",
        },
    },
    brick_wall_ext: { thickness: 1, material: "brick" },
    brick_wall_ext_short: { thickness: 1, height: 0.5, material: "brick" },
    brick_wall_ext_thicker: { thickness: 3, material: "brick" },
    concrete_wall_ext_thin: { thickness: 0.75, material: "concrete" },
    concrete_wall_ext: { thickness: 1, material: "concrete" },
    concrete_wall_ext_thick: { thickness: 2, material: "concrete" },
    concrete_wall_ext_thicker: { thickness: 3, material: "concrete" },
    metal_wall_ext: { thickness: 1, material: "metal" },
    metal_wall_ext_short: { thickness: 1, height: 0.5, material: "metal" },
    metal_wall_ext_thick: { thickness: 2, material: "metal" },
    metal_wall_ext_thicker: { thickness: 3, material: "metal" },
    glass_wall: {
        thickness: 1,
        material: "glass",
        sprites: {
            9: "map-wall-glass-9.img",
            10: "map-wall-glass-10.img",
            12: "map-wall-glass-12.img",
            13: "map-wall-glass-13.img",
        },
        byLength: { 9: { health: 100 }, 10: { health: 50 }, 12: { health: 50 }, 13: { health: 75 } },
    },
    barn_wall_int: {
        thickness: 1,
        hitParticle: "ltgreenChip",
        material: "wood",
        imgArgs: [0x6d7645],
        sprites: {
            2: "map-wall-02-rounded.img",
            2.5: "map-wall-02-5-rounded.img",
            4: "map-wall-04-rounded.img",
            5: "map-wall-05-rounded.img",
            6: "map-wall-06-rounded.img",
            7: "map-wall-07-rounded.img",
            8: "map-wall-08-rounded.img",
            11: "map-wall-11-rounded.img",
            13: "map-wall-13-rounded.img",
        },
    },
    bank_wall_int: {
        thickness: 1,
        material: "wood",
        imgArgs: [0x79563e],
        sprites: {
            3: "map-wall-03-rounded.img",
            4: "map-wall-04-rounded.img",
            5: "map-wall-05-rounded.img",
            8: "map-wall-08-rounded.img",
        },
    },
    reserve_perm_wall_ext: { thickness: 1, hitParticle: "blackChip", material: "woodPerm" },
    reserve_wall_int: {
        thickness: 1,
        material: "wood",
        imgArgs: [0x4f240d],
        sprites: {
            3: "map-wall-03-rounded.img",
            4: "map-wall-04-rounded.img",
            5: "map-wall-05-rounded.img",
            6: "map-wall-06-rounded.img",
            8: "map-wall-08-rounded.img",
            9: "map-wall-09-rounded.img",
            10: "map-wall-10-rounded.img",
            12: "map-wall-12-rounded.img",
            13: "map-wall-13-rounded.img",
            16: "map-wall-16-rounded.img",
        },
        byLength: {
            3: { health: 100 },
            4: { health: 100 },
            12: { health: 125 },
            13: { health: 200 },
            16: { health: 200 },
        },
    },
    police_wall_int: {
        thickness: 1,
        material: "wood",
        imgArgs: [0x1b1f27],
        sprites: {
            2: "map-wall-02-rounded.img",
            3: "map-wall-03-rounded.img",
            4: "map-wall-04-rounded.img",
            6: "map-wall-06-rounded.img",
            7: "map-wall-07-rounded.img",
            8: "map-wall-08-rounded.img",
            10: "map-wall-10-rounded.img",
        },
    },
    house_wall_int: {
        thickness: 1,
        hitParticle: "tanChip",
        material: "wood",
        imgArgs: [0xa18168],
        sprites: {
            4: "map-wall-04-rounded.img",
            5: "map-wall-05-rounded.img",
            8: "map-wall-08-rounded.img",
            9: "map-wall-09-rounded.img",
            11: "map-wall-11-rounded.img",
            14: "map-wall-14-rounded.img",
        },
    },
    cabin_wall_int: {
        thickness: 1,
        hitParticle: "tanChip",
        material: "wood",
        imgArgs: [0xa18168],
        sprites: { 5: "map-wall-05-rounded.img", 10: "map-wall-10-rounded.img", 13: "map-wall-13-rounded.img" },
    },
    mansion_wall_int: {
        thickness: 1,
        hitParticle: "ltgreenChip",
        material: "wood",
        imgArgs: [0xffdf95],
        sprites: {
            1: "map-wall-01-rounded.img",
            5: "map-wall-05-rounded.img",
            6: "map-wall-06-rounded.img",
            7: "map-wall-07-rounded.img",
            8: "map-wall-08-rounded.img",
            9: "map-wall-09-rounded.img",
            10: "map-wall-10-rounded.img",
            11: "map-wall-11-rounded.img",
            12: "map-wall-12-rounded.img",
            13: "map-wall-13-rounded.img",
        },
    },
    stone_wall_int: { thickness: 1.2, material: "stone", imgArgs: [0xffffff], sprites: { 4: "map-wall-04-stone.img" } },
    wood_perm_wall_ext: { thickness: 1, hitParticle: "blackChip", material: "woodPerm" },
    wood_perm_wall_ext_thicker: { thickness: 3, hitParticle: "blackChip", material: "woodPerm" },
    teahouse_wall_int: {
        thickness: 1,
        hitParticle: "tanChip",
        material: "wood",
        imgArgs: [0x540000, 0.95],
        sprites: {
            3: "map-wall-03.img",
            4: "map-wall-04.img",
            5: "map-wall-05.img",
            7: "map-wall-07.img",
            12: "map-wall-12.img",
            13: "map-wall-13.img",
            14: "map-wall-14.img",
            18: "map-wall-18.img",
        },
    },
    club_wall_int: {
        thickness: 1,
        material: "wood",
        sprites: { 6: "map-wall-06-rounded.img", 10: "map-wall-10-rounded.img" },
        byLength: {
            6: { hitParticle: "tanChip", imgArgs: [0xa18168] },
            10: { hitParticle: "redChip", imgArgs: [0x6e272c] },
        },
    },
    bathhouse_column: {
        thickness: 2,
        hitParticle: "whiteChip",
        material: "concrete",
        imgArgs: [0xcdb579],
        sprites: { 2: "map-bathhouse-column-02.img" },
    },
};

/** Every wall type the layouts use, created on first use; registered after the other map objects. */
export const WallDefs: Record<string, ObstacleDef> = {};

export function lengthName(len: number) {
    return String(len).replace(".", "_");
}

function family(name: string): WallFamily {
    const f = WallFamilies[name];
    if (!f) throw new Error(`Unknown wall family "${name}"; families: ${Object.keys(WallFamilies).join(", ")}`);
    return f;
}

/** Returns the obstacle type for a `family` wall of `len` units, creating it on first use. */
export function wallType(name: string, len: number): string {
    const type = `${name}_${lengthName(len)}`;
    if (WallDefs[type]) return type;
    // A hand-written obstacle owns its name (bridge_rail_3 is 4 long, glass_wall_12_2 is a
    // second sprite); a wall run may reuse it only when it is exactly that size.
    const handWritten = BuildingObjectDefs[type];
    if (handWritten) {
        const c = handWritten.collision;
        const fits = c.type === 1 && c.max.y - c.min.y === len
            && (c.max.x - c.min.x) / 2 === family(name).thickness / 2;
        if (!fits) {
            throw new Error(`${type} is a hand-written obstacle, not a ${len} long ${name} wall; place it as an obj`);
        }
        return type;
    }
    const { low, thickness, sprites, byLength, imgArgs, ...props } = family(name);
    if (low) {
        const collision = collider.createAabbExtents(v2.create(0, 0), v2.create(thickness / 2, len / 2));
        WallDefs[type] = createLowWall({ collision, img: low.img });
        return type;
    }
    const { imgArgs: lengthImgArgs, ...lengthProps } = byLength?.[len] ?? {};
    const sprite = sprites?.[len] ?? (sprites ? `gen-wall-${thickness}x${len}.img` : undefined);
    if (!props.material) throw new Error(`Wall family "${name}" needs a material`);
    WallDefs[type] = createWall({
        ...props,
        ...lengthProps,
        extents: v2.create(thickness / 2, len / 2),
        ...(sprite ? { img: wallImg(sprite, ...(lengthImgArgs ?? imgArgs ?? [])) } : {}),
    });
    return type;
}

/**
 * Makes sure a `<family>_<length>` type a layout names directly (a wall placed as an
 * obj, a pick, a variant slot) exists; other types pass through untouched.
 */
export function resolveWallName(type: string): void {
    const m = /^(.+?)_(\d+)(?:_(\d+))?$/.exec(type);
    if (!m || !WallFamilies[m[1]] || BuildingObjectDefs[type]) return;
    wallType(m[1], Number(m[3] ? `${m[2]}.${m[3]}` : m[2]));
}

/** Length of a door, window or wall obstacle along its long side, at ori 0. */
export function obstacleLength(type: string) {
    const def = BuildingObjectDefs[type] ?? WallDefs[type];
    if (!def) throw new Error(`Unknown building obstacle ${type}`);
    const col = def.collision;
    if (col.type !== 1) throw new Error(`${type} is not a box`);
    return col.max.y - col.min.y;
}
