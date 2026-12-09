// Building tools. Run from the repo root: bun building <command> ...
//
//   catalog [filter] [--kind k] [--map m] [--json]   what can go in a building, sizes, map support
//   check [types...] [--map m]                       furniture inside walls, sprites the map can't draw
//   diff save | diff [types...] [--file f]           snapshot / compare every type's defs and network ids
//   shot <type>[?query]... [--out dir] [--views v]   auto-framed editor screenshots (needs the client dev server)
//   query '<js expr>' [--kind k] [--tally]           ask a question of every building/structure
type Command = (args: string[], opts: Record<string, string | true>) => number | Promise<number>;

// Loaded on demand: shot pulls in the browser driver, which costs ~0.2s to import.
const commands: Record<string, () => Promise<Command>> = {
    catalog: async () => (await import("./catalog.ts")).catalog,
    check: async () => (await import("./check.ts")).check,
    diff: async () => (await import("./diff.ts")).diff,
    shot: async () => (await import("./shot.ts")).shot,
    query: async () => (await import("./query.ts")).query,
};

const [command, ...rest] = process.argv.slice(2);
const args: string[] = [];
const opts: Record<string, string | true> = {};
for (let i = 0; i < rest.length; i++) {
    const a = rest[i];
    if (!a.startsWith("--")) {
        args.push(a);
        continue;
    }
    const next = rest[i + 1];
    if (next !== undefined && !next.startsWith("--")) {
        opts[a.slice(2)] = next;
        i++;
    } else {
        opts[a.slice(2)] = true;
    }
}

const load = commands[command];
if (!load) {
    console.log(`usage: bun building <${Object.keys(commands).join("|")}> ...`);
    process.exit(command ? 1 : 0);
}
try {
    process.exit(await (await load())(args, opts));
} catch (e) {
    // Usage and input mistakes: the message is the whole story.
    console.error(`error: ${(e as Error).message}`);
    process.exit(2);
}

export {};
