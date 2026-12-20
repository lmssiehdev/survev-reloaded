import { expect, test } from "bun:test";
import Camera from "../src/camera.ts";

test("a stall followed by bunched packets keeps player movement near the server cadence", () => {
    const camera = new Camera();
    for (const interval of [0.03, 0.03, 0.12, 0, 0, 0.015, 0.045]) {
        camera.m_recordUpdateInterval(interval, 1 / 60);
        expect(camera.m_interpInterval).toBe(interval);
        expect(camera.m_playerInterpInterval).toBeGreaterThan(0.02);
        expect(camera.m_playerInterpInterval).toBeLessThan(0.033);
    }
});

test("players follow a different steady server rate", () => {
    const camera = new Camera();
    for (const interval of [0.05, 0.02]) {
        for (let i = 0; i < 60; i++) camera.m_recordUpdateInterval(interval, 1 / 120);
        expect(camera.m_playerInterpInterval).toBeCloseTo(interval, 4);
    }
});

test("slow frames retain the original interpolation period", () => {
    const camera = new Camera();
    for (const interval of [0.015, 0.045, 0.03]) {
        camera.m_recordUpdateInterval(interval, 1 / 30);
        expect(camera.m_playerInterpInterval).toBe(interval);
    }
});
