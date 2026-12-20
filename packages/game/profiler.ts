/** Game.update runs the same phases in sequence. Only a slow tick needs a sorted report. */
export class Profiler {
    readonly samples: Record<string, number> = {};
    private previous = 0;

    start() {
        this.previous = performance.now();
    }

    mark(phase: string) {
        const now = performance.now();
        this.samples[phase] = now - this.previous;
        this.previous = now;
    }

    getStats() {
        return Object.entries(this.samples)
            .sort((a, b) => b[1] - a[1])
            .map(([name, ms]) => `${`${ms.toFixed(2)}ms`.padEnd(8)} ${name}`)
            .join("\n");
    }
}
