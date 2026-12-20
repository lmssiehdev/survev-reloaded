import { GameConfig } from "@survev/shared/gameConfig.ts";
import { ObjectType } from "@survev/shared/net/objectSerializeFns.ts";
import { coldet, type Collider } from "@survev/shared/utils/coldet.ts";
import { collider } from "@survev/shared/utils/collider.ts";
import { util } from "@survev/shared/utils/util.ts";
import { v2, type Vec2 } from "@survev/shared/utils/v2.ts";
import { CircleQuery } from "./grid.ts";
import type { GameObject } from "./objects/gameObject.ts";
import type { Obstacle } from "./objects/obstacle.ts";
import type { Player } from "./objects/player.ts";

/** One player's spatial query, collision buffers and ordered region contacts. */
export class PlayerMovement {
    private readonly query = new CircleQuery();
    private readonly candidates: GameObject[] = [];
    private readonly nearbyObstacles: Obstacle[] = [];
    private readonly nearbyRegions: GameObject[] = [];
    private readonly clearance = collider.createAabb(v2.create(0), v2.create(0));
    private readonly colliding: Collider[] = [];

    /** Advance in place. The returned regions remain valid until this player's next move. */
    move(player: Player, movement: Vec2, steps: number, dt: number, hasTreeClimbing: boolean) {
        const pos = player.pos;
        const travel = player.speed * dt;
        const radius = GameConfig.player.maxVisualRadius * player.scale + travel;
        if (player.game.grid.refreshCircle(pos, radius, this.query, this.candidates)) {
            this.refreshMovementCandidates(pos, this.candidates);
            this.candidates.length = 0;
        }
        const speedToAdd = (player.speed / steps) * dt;

        // The movement vector has length at most one. A circle expanded by the full
        // travel distance (plus rounding slack) covers every step until the first hit.
        // Keep all candidates in order: resolving a hit can push us outside that circle.
        const colliding = this.colliding;
        const rad = player.rad;
        const reach = rad + travel + 0.001;
        const { min, max } = this.clearance;
        const clear = pos.x - reach > min.x && pos.x + reach < max.x
            && pos.y - reach > min.y && pos.y + reach < max.y;
        if (clear || player.debug.noClip) {
            // Preserve the exact rounding of each substep even with no obstacles.
            for (let i = 0; i < steps; i++) v2.addScaledInPlace(pos, movement, speedToAdd);
            return this.nearbyRegions;
        }

        const obstacles = this.nearbyObstacles;
        let mayCollide = steps === 1;
        for (let j = 0; j < obstacles.length; j++) {
            const obj = obstacles[j];
            if (!obj.collidable) continue;
            if (obj.dead) continue;
            if (!util.sameLayer(obj.layer, player.layer)) continue;
            if (obj.isTree && hasTreeClimbing) continue;
            const col = obj.collider;
            colliding.push(col);
            if (!mayCollide) {
                mayCollide = col.type === collider.Type.Circle
                    ? coldet.testCircleCircle(pos, reach, col.pos, col.rad)
                    : coldet.testCircleAabb(pos, reach, col.min, col.max);
            }
        }

        const count = mayCollide ? colliding.length : 0;
        for (let i = 0; i < steps; i++) {
            v2.addScaledInPlace(pos, movement, speedToAdd);

            for (let j = 0; j < count; j++) {
                const collision = collider.intersectCircle(colliding[j], pos, rad);
                if (collision) {
                    v2.addScaledInPlace(pos, collision.dir, collision.pen + 0.001);
                }
            }
        }
        if (colliding.length) colliding.length = 0;

        return this.nearbyRegions;
    }

    // A movement query covers the same ordered candidates until its cells or their
    // contents change. Grid also invalidates it when a collider changes in place.
    private refreshMovementCandidates(pos: Vec2, candidates: GameObject[]) {
        const obstacles = this.nearbyObstacles;
        const objs = this.nearbyRegions;
        const { min, max } = this.clearance;
        min.x = min.y = -Infinity;
        max.x = max.y = Infinity;
        obstacles.length = 0;
        objs.length = 0;
        for (let i = 0; i < candidates.length; i++) {
            const obj = candidates[i];
            if (obj.__type === ObjectType.Obstacle) {
                obstacles.push(obj);
                this.limitClearance(pos, obj.collider);
                if (obj.isDoor) objs.push(obj);
            } else if (
                obj.__type === ObjectType.Building || obj.__type === ObjectType.Structure
                || obj.__type === ObjectType.Smoke
            ) {
                objs.push(obj);
            }
        }
    }

    // Separate the player from the obstacle's bounding box along the axis with
    // the largest gap. A sweep strictly inside all these limits cannot hit any
    // candidate, even if its layer or collision flags change between ticks.
    private limitClearance(pos: Vec2, col: Collider) {
        const { x, y } = pos;
        const { min, max } = this.clearance;
        const circle = col.type === collider.Type.Circle;
        const minX = circle ? col.pos.x - col.rad : col.min.x;
        const maxX = circle ? col.pos.x + col.rad : col.max.x;
        const minY = circle ? col.pos.y - col.rad : col.min.y;
        const maxY = circle ? col.pos.y + col.rad : col.max.y;
        const left = x - maxX;
        const right = minX - x;
        const below = y - maxY;
        const above = minY - y;
        const gap = Math.max(left, right, below, above);
        if (gap === left) min.x = Math.max(min.x, maxX);
        else if (gap === right) max.x = Math.min(max.x, minX);
        else if (gap === below) min.y = Math.max(min.y, maxY);
        else max.y = Math.min(max.y, minY);
    }
}
