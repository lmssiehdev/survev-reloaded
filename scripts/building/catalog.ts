import { allTypes, kind, mapAtlases, ownSprites, size, spriteAtlases, spriteNeedsAtlas } from "./defs.ts";

/**
 * building catalog [filter] [--kind obstacle|wall|door|window|decal|building|structure] [--map main] [--json]
 * What can go in a building: size at ori 0, kind, sprite, and whether the map can draw it.
 */
export function catalog(args: string[], opts: Record<string, string | true>) {
    const filter = args[0] ?? "";
    const map = String(opts.map ?? "main");
    const loaded = mapAtlases(map);
    const rows = allTypes()
        .filter((t) => t.includes(filter))
        .filter((t) => !opts.kind || kind(t) === opts.kind)
        .map((type) => {
            const sprites = ownSprites(type).filter(spriteNeedsAtlas);
            const missing = sprites.filter((s) => !spriteAtlases(s).some((a) => loaded.includes(a)));
            const { w, h } = size(type);
            return {
                type,
                kind: kind(type),
                w,
                h,
                sprite: sprites[0] ?? "",
                drawsOn: missing.length
                    ? `missing on ${map} (in ${[...new Set(missing.flatMap(spriteAtlases))].join(",") || "no atlas"})`
                    : "ok",
            };
        })
        .sort((a, b) => a.kind.localeCompare(b.kind) || a.type.localeCompare(b.type));

    if (opts.json) {
        console.log(JSON.stringify(rows, null, 1));
        return 0;
    }
    const pad = (s: string | number, n: number) => String(s).padEnd(n);
    console.log(`${pad("type", 30)}${pad("kind", 10)}${pad("w x h", 13)}${pad("sprite", 38)}draws on ${map}`);
    for (const r of rows) {
        console.log(
            `${pad(r.type, 30)}${pad(r.kind, 10)}${pad(`${r.w} x ${r.h}`, 13)}${pad(r.sprite, 38)}${r.drawsOn}`,
        );
    }
    console.log(`${rows.length} types`);
    return 0;
}
