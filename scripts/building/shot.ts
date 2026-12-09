import { existsSync, mkdirSync, readdirSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { chromium, type Page } from "playwright-core";
import sharp from "sharp";
import { collider } from "../../packages/shared/utils/collider.ts";
import { math } from "../../packages/shared/utils/math.ts";
import { v2 } from "../../packages/shared/utils/v2.ts";
import { childTypes, def, mapsSpawning, parentsOf, replacedBy, size } from "./defs.ts";

const VIEW = 640; // px, each view is square
const PX_PER_UNIT_AT_ZOOM_1 = 16;
const DEFAULT_OUT = resolve(import.meta.dirname, "../../node_modules/.cache/building/shots");

/** Each view is a set of editor params on top of the framing. */
const views: Record<string, Record<string, string>> = {
    floor: { ceilings: "0", collision: "0", layer: "0" },
    roof: { ceilings: "1", collision: "0", layer: "0" },
    collision: { ceilings: "0", collision: "1", layer: "0" },
    below: { ceilings: "0", collision: "0", layer: "1" },
    "below-collision": { ceilings: "0", collision: "1", layer: "1" },
};

type Box = { min: { x: number; y: number }; max: { x: number; y: number } };

/** Bridge land and water bounds of the type, or of the first thing inside it that has some. */
function bridgeBounds(
    type: string,
    pos = v2.create(0, 0),
    ori = 0,
    depth = 0,
): { land: Box[]; water: Box[] } | undefined {
    const d = def(type);
    if (d.type !== "building" && d.type !== "structure") return undefined;
    const place = (b: Box) => collider.toAabb(collider.transform(b as never, pos, math.oriToRad(ori), 1));
    if (d.bridgeLandBounds?.length || d.bridgeWaterBounds?.length) {
        return { land: (d.bridgeLandBounds ?? []).map(place), water: (d.bridgeWaterBounds ?? []).map(place) };
    }
    if (depth > 3) return undefined;
    const children = d.type === "building" ? d.mapObjects : d.layers;
    for (const c of children) {
        if (typeof c.type !== "string" || !c.type) continue;
        const found = bridgeBounds(c.type, math.addAdjust(pos, c.pos, ori), (c.ori + ori) % 4, depth + 1);
        if (found) return found;
    }
    return undefined;
}

/**
 * Bounds of a structure this type is a layer of (a bridge deck), also through the type it
 * stands in for on some map (bridge_lg_01x replaces bridge_lg_01 on snow maps).
 */
function boundsFromParent(type: string) {
    for (const self of [type, ...replacedBy(type)]) {
        for (const parent of parentsOf(self)) {
            const p = def(parent);
            const layer = p.type === "structure" ? p.layers.find((l) => l.type === self) : undefined;
            if (!layer || layer.ori !== 0) continue;
            const found = bridgeBounds(parent, v2.create(-layer.pos.x, -layer.pos.y));
            if (found) return found;
        }
    }
    return undefined;
}

/**
 * `river=` editor param for a type with bridge bounds: a straight river across the
 * bridge span, wider than the water bounds and clear of the land bounds. Docks and
 * shore buildings (land on one side) get a river starting at the land's edge.
 */
function riverParam(type: string, ori: number): string | undefined {
    const b = bridgeBounds(type) ?? boundsFromParent(type);
    if (!b || !b.land.length) return undefined;
    const all = b.water.length ? b.water : b.land;
    const cx = (Math.min(...all.map((w) => w.min.x)) + Math.max(...all.map((w) => w.max.x))) / 2;
    const cy = (Math.min(...all.map((w) => w.min.y)) + Math.max(...all.map((w) => w.max.y))) / 2;
    const tryAxis = (axis: "x" | "y") => {
        const c = axis === "x" ? cx : cy;
        const lo = b.land.filter((l) => l.max[axis] <= c).map((l) => l.max[axis]);
        const hi = b.land.filter((l) => l.min[axis] >= c).map((l) => l.min[axis]);
        return { lo: lo.length ? Math.max(...lo) : undefined, hi: hi.length ? Math.min(...hi) : undefined };
    };
    const waterHalf = (axis: "x" | "y") =>
        b.water.length
            ? (Math.max(...b.water.map((w) => w.max[axis])) - Math.min(...b.water.map((w) => w.min[axis]))) / 2
            : 0;
    let line: { width: number; at: [number, number]; flow: [number, number] } | undefined;
    for (const axis of ["x", "y"] as const) {
        const { lo, hi } = tryAxis(axis);
        const flow: [number, number] = axis === "x" ? [0, 1] : [1, 0];
        if (lo !== undefined && hi !== undefined) {
            // Land on both sides: the river runs between them, across this axis.
            const half = (hi - lo) / 2;
            const width = waterHalf(axis) + (half - waterHalf(axis)) * 0.6;
            const mid = (lo + hi) / 2;
            line = { width, at: axis === "x" ? [mid, cy] : [cx, mid], flow };
            break;
        }
        // One-sided only along an axis where land and water don't overlap at all.
        const apart = b.water.every((w) =>
            b.land.every((l) => l.max[axis] <= w.min[axis] || l.min[axis] >= w.max[axis])
        );
        if (!line && apart && b.water.length && (lo !== undefined || hi !== undefined)) {
            // Land on one side only (docks): the river's near bank is the land's edge.
            const edge = (lo ?? hi)!;
            const sign = lo !== undefined ? 1 : -1;
            const far = Math.max(...all.map((w) => Math.abs(w[sign > 0 ? "max" : "min"][axis] - edge)));
            const width = Math.max(6, far + 2);
            const mid = edge + sign * width;
            line = { width, at: axis === "x" ? [mid, cy] : [cx, mid], flow };
        }
    }
    if (!line) return undefined;
    const rot = (p: [number, number]) => math.addAdjust(v2.create(0, 0), v2.create(p[0], p[1]), ori);
    const from = rot(line.at);
    const to = rot([line.at[0] + line.flow[0], line.at[1] + line.flow[1]]);
    return [line.width, from.x, from.y, to.x, to.y].map((n) => +n.toFixed(2)).join(",");
}

/** True when the type or anything in it is a structure with a floor below. */
function hasBelow(type: string, seen = new Set<string>()): boolean {
    if (seen.has(type)) return false;
    seen.add(type);
    const d = def(type);
    if (d.type === "structure" && d.layers.length > 1) return true;
    return childTypes(type).some((c) => hasBelow(c, seen));
}

function findChromium(): string {
    if (process.env.CHROMIUM_PATH) return process.env.CHROMIUM_PATH;
    const root = join(homedir(), ".cache/ms-playwright");
    const dirs = existsSync(root) ? readdirSync(root).sort().reverse() : [];
    for (const dir of dirs) {
        for (
            const bin of [
                "chrome-headless-shell-linux64/chrome-headless-shell",
                "chrome-linux64/chrome",
                "chrome-linux/chrome",
            ]
        ) {
            const path = join(root, dir, bin);
            if (dir.startsWith("chromium") && existsSync(path)) return path;
        }
    }
    throw new Error(
        "No chromium found. Run `bunx playwright-core install chromium-headless-shell` or set CHROMIUM_PATH.",
    );
}

/** Editor params that fit the whole building (any ori) in a VIEW x VIEW canvas. */
function framing(type: string, ori: number) {
    const s = size(type);
    const [w, h] = ori % 2 ? [s.h, s.w] : [s.w, s.h];
    const zoom = Math.min(VIEW / ((w + 4) * PX_PER_UNIT_AT_ZOOM_1), VIEW / ((h + 4) * PX_PER_UNIT_AT_ZOOM_1));
    // The camera follows the player, so stand it in the middle of the bounds.
    const cx = (s.min.x + s.max.x) / 2;
    const cy = (s.min.y + s.max.y) / 2;
    const center = [[cx, cy], [-cy, cx], [-cx, -cy], [cy, -cx]][ori % 4];
    return { zoom: zoom.toFixed(3), pos: center.map((n) => n.toFixed(2)).join(",") };
}

async function capture(page: Page, query: URLSearchParams) {
    await page.evaluate((q) => (window as any).buildingEditor.show(q), query.toString());
    await page.waitForFunction(() => (window as any).buildingEditor.ready(), undefined, { timeout: 20000 });
    // Roof fades are snapped by show(); two frames let the scene and debug lines redraw.
    await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
    return page.screenshot({ clip: { x: 0, y: 0, width: VIEW, height: VIEW } });
}

/**
 * building shot <type>[?query]... [--views floor,roof,collision,below,below-collision] [--out dir] [--url editorUrl]
 * One image per type with the views side by side, framed to the building.
 * Types with a floor below (structures, complexes) get the `below` views too.
 * --timing prints how long each step took.
 * Query params override the editor settings, e.g. `club_01?ori=1` or `shack_02?pos=0,-8`.
 */
export async function shot(args: string[], opts: Record<string, string | true>) {
    if (!args.length) throw new Error("usage: building shot <type>[?query]...");
    const chosen = typeof opts.views === "string" ? opts.views.split(",") : undefined;
    for (const v of chosen ?? []) {
        if (!views[v]) throw new Error(`Unknown view ${v}; views: ${Object.keys(views).join(", ")}`);
    }
    const out = typeof opts.out === "string" ? resolve(opts.out) : DEFAULT_OUT;
    mkdirSync(out, { recursive: true });

    const url = typeof opts.url === "string"
        ? opts.url
        : `http://127.0.0.1:${process.env.CLIENT_PORT ?? 3000}/building-editor/index.html`;
    const up = await fetch(url).then((r) => r.ok).catch(() => false);
    if (!up) throw new Error(`Editor not reachable at ${url}. Start the client: bun dev:client (or pass --url).`);

    const t0 = performance.now();
    const lap = (what: string) =>
        opts.timing && console.log(`  ${((performance.now() - t0) / 1000).toFixed(2)}s ${what}`);
    // A browser server exposes its process, so it can be killed at the end instead of
    // waiting ~1s for a graceful close.
    const server = await chromium.launchServer({
        executablePath: findChromium(),
        args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
    });
    const browser = await chromium.connect(server.wsEndpoint());
    const page = await browser.newPage({ viewport: { width: VIEW, height: VIEW } });
    const errors = new Set<string>();
    page.on("pageerror", (e) => errors.add(String(e)));
    page.on("response", (r) => r.status() >= 400 && errors.add(`${r.status()} ${r.url()}`));
    await page.goto(`${url}?ui=0&grid=0`);
    await page.waitForFunction(() => (window as any).buildingEditor?.ready(), undefined, { timeout: 30000 });
    lap("editor loaded");

    for (const target of args) {
        const [type, extra = ""] = target.split("?", 2);
        const custom = new URLSearchParams(extra);
        const ori = Number(custom.get("ori") ?? 0);
        const shots: Array<{ name: string; png: Buffer }> = [];
        const below = hasBelow(type) ? ["below", "below-collision"] : [];
        // Load the textures of a map that spawns it (snow variants need the snow atlas).
        const maps = mapsSpawning(type);
        const map = maps.includes("main") || !maps.length ? "main" : maps[0];
        const viewNames = chosen ?? ["floor", "roof", "collision", ...below];
        // Bridges and shore buildings get water under them; `?river=0` turns it off.
        const river = riverParam(type, ori) ?? "0";
        for (const name of viewNames) {
            const query = new URLSearchParams({
                object: type,
                map,
                ori: String(ori),
                ui: "0",
                grid: "0",
                ...framing(type, ori),
                ...views[name],
                river,
            });
            for (const [k, v] of custom) query.set(k, v);
            shots.push({ name, png: await capture(page, query) });
            lap(`view ${name}`);
        }
        const file = join(out, `${type}${extra ? `-${extra.replace(/[^a-z0-9.-]+/gi, "_")}` : ""}.png`);
        await sheet(shots, `${type}${extra ? ` ?${extra}` : ""}`, file);
        lap("sheet written");
        console.log(file);
    }
    server.process().kill("SIGKILL");
    if (errors.size) console.log(`page errors:\n  ${[...errors].join("\n  ")}`);
    console.log(`${args.length} building(s) in ${((performance.now() - t0) / 1000).toFixed(1)}s`);
    return 0;
}

/** Lays the views out in a row with captions and writes one PNG. */
async function sheet(shots: Array<{ name: string; png: Buffer }>, title: string, file: string) {
    const gap = 8;
    const width = shots.length * (VIEW + gap) + gap;
    const height = VIEW + 40;
    const esc = (t: string) => t.replace(/[<>&]/g, (c) => `&#${c.charCodeAt(0)};`);
    const labels = shots
        .map((s, i) => `<text x="${gap + i * (VIEW + gap) + 2}" y="${VIEW + 30}">${esc(s.name)}</text>`)
        .join("");
    const caption = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
        <style>text { font: 14px sans-serif; fill: #ddd; }</style>${labels}
        <text x="${width - gap}" y="${VIEW + 30}" text-anchor="end" style="opacity:.7">${esc(title)}</text></svg>`);
    await sharp({ create: { width, height, channels: 3, background: "#222" } })
        .composite([
            ...shots.map((s, i) => ({ input: s.png, left: gap + i * (VIEW + gap), top: gap })),
            { input: caption, left: 0, top: 0 },
        ])
        .png()
        .toFile(file);
}
