import { math } from "@survev/shared/utils/math.ts";

/** One estimate per match, shared by every player. All durations are in seconds. */
export class PlayerInterpolation {
    private period = 0.03;
    private duration = 0;

    observe(interval: number, frameTime: number) {
        // Bound each sample so a stall and its catch-up burst cannot dominate the estimate.
        const sample = math.clamp(interval, this.period * 0.5, this.period * 1.5);
        this.period += (sample - this.period) / 8;

        // Allow early packets to catch up. Smoothing on slow frames increased pauses in replays.
        const minimum = this.period * 0.8;
        this.duration = frameTime >= minimum ? interval : math.clamp(interval, minimum, this.period);
    }

    progress(elapsed: number) {
        return this.duration > 0 ? math.clamp(elapsed / this.duration, 0, 1) : 1;
    }
}
