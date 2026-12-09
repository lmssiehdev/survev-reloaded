import {
    type FxEffect,
    FxEffects,
    type MatchFx,
    type WeatherName,
    WeatherNames,
} from "@survev/shared/defs/mapFxDefs.ts";
import { createStore } from "solid-js";
import { controller } from "../ui/controller.ts";
import type { MapFx } from "./mapFx.ts";

// Dev only: override what the server picked with ?fx=all|light,sway,... ?fxTime=<hour>|cycle and
// ?weather=<name>. The dev menu's FX tab (components/DevMenu.tsx) changes them during a match.

/** a full day while cycling, in seconds */
export const CycleSeconds = 120;

export function devOverrides(fx: MatchFx): MatchFx {
    const params = new URLSearchParams(window.location.search);
    const fxParam = params.get("fx");
    const timeParam = params.get("fxTime");
    const weatherParam = params.get("weather");
    const out = { ...fx };
    if (fxParam !== null) {
        const keys = fxParam.split(",");
        out.effects = FxEffects.filter((k) => fxParam === "all" || keys.includes(k));
    }
    if (timeParam === "cycle") out.dayLength = CycleSeconds;
    if (timeParam !== null && timeParam !== "cycle") {
        out.hour = Number(timeParam) || 0;
        out.dayLength = 0;
    }
    const weather = WeatherNames.find((name) => name === weatherParam);
    if (weather) out.weather = weather;
    return out;
}

/** what the FX tab shows; MapFx writes it when something changes, and the stats once a second */
export const [fxDebug, setFxDebug] = createStore({
    effects: [] as FxEffect[],
    weather: "clear" as WeatherName,
    hour: 15,
    cycling: false,
    stats: "",
});

/** the current match's effects, for the FX tab's handlers */
export const [devMapFx, setDevMapFx] = controller<MapFx | null>();

/** once a second, what the effects cost on the CPU */
export class FxStats {
    ms = 0;
    frames = 0;
    last = performance.now();

    record(fx: MapFx, ms: number) {
        this.ms += ms;
        this.frames++;
        const now = performance.now();
        if (now - this.last < 1000) return;
        const fps = (this.frames * 1000) / (now - this.last);
        const cpu = this.ms / this.frames;
        setFxDebug((s) => {
            s.hour = fx.currentHour();
            s.stats = `${fps.toFixed(0)} fps · fx ${
                cpu.toFixed(2)
            } ms · ${fx.shadows.count} shadows · ${fx.lights.count} lights`;
        });
        this.ms = 0;
        this.frames = 0;
        this.last = now;
    }
}
