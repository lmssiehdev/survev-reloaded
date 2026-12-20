import type { BunPlugin } from "bun";
import fs from "node:fs";
import path from "node:path";

/**
 * Production bundle for the bun apps (apps/api, apps/server).
 *
 * Usage, from the app directory: bun ../../scripts/buildApp.ts <entry> [...entries] [--aot <entry> ...]
 * Writes a flat dist/ (dist/<entry name>.js) next to the app's package.json.
 */
const appDir = process.cwd();
const outdir = path.join(appDir, "dist");
const entries = process.argv.slice(2);
const aotIndex = entries.indexOf("--aot");
const nativeEntries = aotIndex < 0 ? [] : entries.splice(aotIndex).slice(1);
if (!entries.length || (aotIndex >= 0 && !nativeEntries.length)) {
    console.error("Usage: bun ../../scripts/buildApp.ts <entry> [...entries] [--aot <entry> ...]");
    process.exit(1);
}

// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: Copyright (c) 2023 gyeongseok.seo
// Bun port of https://github.com/gseok/vite-plugin-strip-block
// (ref: https://github.com/jballant/webpack-strip-block)
function stripBlockPlugin(options: { start: string; end: string }): BunPlugin {
    const escapeRe = (s: string) => s.replace(/[-[\]{}()*+?.,\\^$\\/|#]/g, "\\$&");
    const regexPattern = new RegExp(
        `\\/\\* ?${escapeRe(options.start)} ?\\*\\/[\\s\\S]*?\\/\\* ?${escapeRe(options.end)} ?\\*\\/`,
        "g",
    );

    return {
        name: "strip-block",
        setup(build) {
            build.onLoad({ filter: /\.[jt]sx?$/ }, async ({ path: filePath }) => {
                const code = await Bun.file(filePath).text();
                return {
                    // Keep source line numbers intact for stack traces and AOT reports.
                    contents: code.replace(regexPattern, (block) => block.replace(/[^\n]/g, "")),
                    loader: path.extname(filePath).slice(1) as "js" | "jsx" | "ts" | "tsx",
                };
            });
        },
    };
}

if (fs.existsSync(outdir)) {
    fs.rmSync(outdir, { recursive: true });
}

const production = {
    define: {
        "process.env.NODE_ENV": "'production'",
    },
    plugins: [
        stripBlockPlugin({
            start: "STRIP_FROM_PROD_SERVER:START",
            end: "STRIP_FROM_PROD_SERVER:END",
        }),
    ],
};

const result = await Bun.build({
    ...production,
    entrypoints: entries.map((entry) => path.join(appDir, entry)),
    outdir,
    // flat output: dist/gameServer.js, dist/gameProcess.js, dist/index.js
    naming: "[name].[ext]",
    target: "bun",
    format: "esm",
    sourcemap: "linked",
    // everything else is bundled, dist/ runs without node_modules.
    // takumi's native addon can't be: it picks a platform binary at runtime, the Dockerfile provides it
    external: ["@takumi-rs/core"],
    minify: {
        syntax: true,
        whitespace: false,
        identifiers: false,
    },
});

if (!result.success) {
    for (const log of result.logs) console.error(log);
    process.exit(1);
}

for (const output of result.outputs) {
    if (output.kind !== "entry-point") continue;
    const size = (output.size / 1024).toFixed(1);
    console.log(`${path.relative(appDir, output.path)}  ${size} KiB`);
}

// Compile from source so Bun can use the TypeScript module graph and report original locations.
for (const entry of nativeEntries) {
    const outfile = path.join(outdir, `${path.parse(entry).name}.aot`);
    const report = process.env.AOT_EXPLAIN || false;
    if (report !== false && report !== "text" && report !== "guards" && report !== "allocations") {
        throw new Error("AOT_EXPLAIN must be text, guards or allocations");
    }
    const native = await Bun.build({
        ...production,
        entrypoints: [path.join(appDir, entry)],
        compile: { outfile, aot: true, runtime: false, explain: report },
    });
    for (const log of native.logs) console.error(log);
    if (!native.success) process.exit(1);
    console.log(path.relative(appDir, outfile));
}
