import { expect, test } from "bun:test";
import { PlayerInterpolation } from "../src/playerInterpolation.ts";

test("a stall followed by bunched packets keeps player movement near the server cadence", () => {
    const clock = new PlayerInterpolation();
    for (const interval of [0.03, 0.03, 0.12, 0, 0, 0.015, 0.045]) {
        clock.observe(interval, 1 / 60);
        expect(clock.progress(0.02)).toBeLessThan(1);
        expect(clock.progress(0.033)).toBe(1);
    }
});

test("players follow a different steady server rate", () => {
    const clock = new PlayerInterpolation();
    for (const interval of [0.05, 0.02]) {
        for (let i = 0; i < 90; i++) clock.observe(interval, 1 / 120);
        expect(clock.progress(interval / 2)).toBeCloseTo(0.5, 4);
    }
});

test("slow frames retain the original interpolation period", () => {
    const clock = new PlayerInterpolation();
    for (const interval of [0.015, 0.045, 0.03]) {
        clock.observe(interval, 1 / 30);
        expect(clock.progress(interval / 2)).toBe(0.5);
    }
});

test("a fresh match and same-frame packets have a defined position", () => {
    const clock = new PlayerInterpolation();
    expect(clock.progress(0)).toBe(1);
    clock.observe(0, 1 / 30);
    expect(clock.progress(0)).toBe(1);
    clock.observe(0.03, 1 / 60);
    expect(clock.progress(0)).toBe(0);
    expect(clock.progress(1)).toBe(1);
});
