# Hosting your own survev server

The production setup is Docker Compose: [Caddy](https://caddyserver.com) serves the client and gets HTTPS
certificates automatically, and proxies to the API, the game server, PostgreSQL and Redis.

## Prerequisites

- A Linux server (VPS) with [Docker Engine and the compose plugin](https://docs.docker.com/engine/install/).
- A domain with two DNS `A` (and `AAAA`) records pointing at the server, e.g. `survev.example.com` (website + API)
  and `game.survev.example.com` (game server).
- Open firewall ports: `80/tcp`, `443/tcp`, `443/udp` and the game ports (`9000-9063/tcp` by default).
  Every game runs on its own port and clients connect to `wss://<game domain>:<port>/play`, Caddy terminates TLS on each.

## Configuration

```sh
git clone https://github.com/leia-uwu/survev.git && cd survev
bun survev-setup    # or: cp .env.example .env and fill in the secrets yourself
```

Everything is an environment variable in `.env`, documented in [`.env.example`](.env.example). For this setup set:

- `SURVEV_DOMAIN`, `SURVEV_GAME_DOMAIN`, `POSTGRES_PASSWORD` and the three secrets (`bun survev-setup` fills these in).
- `REGION` and `REGION_L10N` for the game server, eg `REGION=na` and `REGION_L10N=index-north-america`.
  The game server registers its region with the API, the region list players see comes from those.

`docker-compose.yml` derives the rest from the domains: the database URL, the public URLs, the API address and
`GAME_PORTS` (= `SURVEV_GAME_PORTS`). The client only bakes in the public `VITE_*` variables, it gets regions,
login methods and the captcha key from the API at runtime. Game modes, the client theme and the captcha toggle are
stored in the database and changed through the API's `/private` routes, without a restart.
For Discord login also set `DISCORD_CLIENT_ID` / `DISCORD_SECRET_ID` (redirect URL `https://<domain>/api/auth/callback/discord`).
This setup serves the site and the API from one domain. If you split them, set `CLIENT_URL` to the client's
origin: the login cookie goes to its host and every subdomain, so the client has to be on the parent domain of
the API (client `example.com`, API `api.example.com`). A client on `www.example.com` never gets the cookie.

`/private/*` is only reachable inside the compose network (`api:8000`), Caddy answers 404 for it.

### Coming from survev-config.hjson

| survev-config.hjson | .env |
| --- | --- |
| `secrets.*` | same names (`SURVEV_API_KEY`, `DISCORD_CLIENT_ID`, ...) |
| `database` | `DATABASE_URL` (set by compose) |
| `oauthRedirectURI` / `oauthBasePath` | `PUBLIC_URL` (set by compose) / `CLIENT_URL` |
| `gameServer.thisRegion`, `regions.<id>` | `REGION`, `REGION_L10N`, `REGION_URL` on each game server |
| `gameServer.firstGamePort` / `maxGames` | `GAME_PORTS` |
| `apiServer` / `gameServer` `proxyIPHeader` | `PROXY_IP_HEADER` (set by compose) |
| `proxies.<host>.apiUrl` | `VITE_API_URL`, logins come from the API |
| `cachingEnabled` | `REDIS_URL` (set by compose) |
| `rateLimitsEnabled`, `logging` | `RATE_LIMITS`, `LOG_LEVEL` |
| `discordGuildId` / `discordRoleId` | `DISCORD_GUILD_ID` / `DISCORD_ROLE_ID` |
| `modes`, `clientTheme`, `captchaEnabled` | the database (`/private`), changes made there before are kept |

## First start, logs, updates

```sh
docker compose up -d --build     # builds the images, migrations run when the api container starts
docker compose ps                # everything should become healthy
docker compose logs -f api game  # or web, postgres, redis
```

Update:

```sh
git pull && docker compose up -d --build && docker image prune -f
```

The Discord bot is optional: set its `DISCORD_*` variables, then `docker compose --profile bot up -d`.

### Game worker isolation

Each match has its own WebSocket port. By default the server reuses a separate Bun process
for each concurrent match. To try one Bun Worker thread per match, set
`GAME_WORKER_MODE=thread` in `.env` and restart the game server. In Docker, run
`docker compose up -d --force-recreate game`. Keep the same port range and proxy settings.
Set `GAME_WORKER_MODE=process` and restart to switch back.

Threads share a process and have weaker crash isolation. A runtime crash can end every match
on that server. Worker termination is experimental. Compare total server memory under load.
The `rssMb` field is process-wide, so each thread reports the same process and summing those
values overcounts memory. Use `port`, `threadId` and `gameId` to identify a match.

Thread mode requires the normal JavaScript build. The server rejects thread mode with an AOT build.

### Optional native game workers

Bun 1.5 can compile the per-match worker ahead of time to reduce startup time and memory use.
The compiler is experimental. Try it on staging and check tick times under load before rolling it out.

```sh
docker compose build --build-arg GAME_AOT=true game
docker compose up -d --no-build game
```

A normal rebuild restores the JavaScript worker. Outside Docker, use `bun run build:game:aot`
and start the server with the same Bun version and platform that built it. Run `bun run build:game`
to switch back.

To see slow paths with source locations, run `AOT_EXPLAIN=text bun run build:game:aot`.
Use `guards` for runtime type checks or `allocations` for heap and stack placement.
These are static reports. Compare `tickP99Ms`, `netSyncP99Ms` and `rssMb` in the worker's
`process.stats` logs under the same player load to check the effect of a change.

## Logging

Every server app logs structured JSON (`LOG_FORMAT=json`, the default in production) to stdout, and ships the same records to [Axiom](https://axiom.co) when it is configured.

| Variable | Meaning |
| --- | --- |
| `LOG_LEVEL` | `debug`, `info`, `warning` or `error` (default `info` in production) |
| `LOG_FORMAT` | `json` (production default) or `pretty` |
| `AXIOM_TOKEN`, `AXIOM_DATASET` | logs go to Axiom only when both are set |
| `AXIOM_URL` | ingest endpoint, default `https://api.axiom.co` |
| `SURVEV_ENV` | `production`, `staging` or `dev`, attached to every record; defaults to `production` when `NODE_ENV=production`, else `dev` |
| `PROCESS_STATS_MS` | interval of the `process.stats` record and of its tick stats window, default 60000 |

Setting up Axiom:

1. Create a dataset (for example `survev`).
2. Create an API token with **ingest-only** permission on that dataset, nothing else.
3. Put `AXIOM_TOKEN` and `AXIOM_DATASET` in `.env`.
4. Set `SURVEV_ENV` per deployment (`production` on the live server, `staging` on staging) and filter on `env` in Axiom.

Create these monitors in Axiom **before deploying** this version, otherwise failures go unnoticed:

- any `level:FATAL` record or `process.crash`
- any `game.proc.died`
- `http.request` with `status >= 500`, more than 10 in 5 minutes
- `game.slow_tick`, `sum(suppressed + 1)` more than 20 in 5 minutes (records are throttled, each one carries how many were suppressed since the previous one, so counting records undercounts)

One 500 response logs both `http.request` (status 500) and `http.unhandled`, so key monitors on `http.request`.
Axiom failures never affect the game, they are printed to stderr and the records are dropped.

Each JSON record has `@timestamp`, `level` (`DEBUG`, `INFO`, `WARN`, `ERROR`, `FATAL`), `message` (the event name), `logger` (the category, e.g. `survev.api.http`), then its own props plus `app`, `env`, `git`, `region` and `pid`.

Event names:

| Event | When |
| --- | --- |
| `process.start`, `process.exit` | process lifecycle |
| `process.crash` | uncaught exception or unhandled rejection, level fatal |
| `game.proc.died` | a game process exited unexpectedly, this includes processes killed after `game.proc.unresponsive` (frozen for 10 s, killed with SIGQUIT), so the `game.proc.died` monitor covers them |
| `game.proc.unresponsive` | the watchdog found a game process silent for 10 s and killed it, followed by `game.proc.died` |
| `http.request` | every API request: method, route, status, durationMs |
| `game.end` | a game ended, with its whole-game flat tick fields: `tickCount`, `tickMeanMs`, `tickP50Ms`, `tickP99Ms`, `tickMaxMs` and the same for `netSync*` |
| `player.leave` | a player left a game |
| `process.stats` | periodic memory and uptime; game processes add `gameId`, `alivePlayers` and the same flat `tick*` / `netSync*` fields per window |
| `game.slow_tick`, `game.slow_netsync` | a tick or netSync over its threshold (throttled) |

## Backups

The database lives in the `postgres-data` volume. Dump it with `pg_dump` (a plain copy of the volume while
Postgres runs is not a safe backup):

```sh
docker compose exec -T postgres pg_dump -U survev -Fc survev > survev-$(date +%F).dump
# restore into an empty database
docker compose exec -T postgres pg_restore -U survev -d survev --clean --if-exists < survev-2026-01-01.dump
```

Nightly at 4:00 with cron (`crontab -e`), keeping 14 days:

```sh
0 4 * * * cd /opt/survev && docker compose exec -T postgres pg_dump -U survev -Fc survev > backups/survev-$(date +\%F).dump && find backups -name '*.dump' -mtime +14 -delete
```

## Local testing without certificates

Set `SURVEV_SCHEME=http`, `SURVEV_HTTP_PORT=8080`, `SURVEV_DOMAIN=localhost` and a `SURVEV_GAME_DOMAIN` that
resolves to the machine, then `REGION_URL=http://<game domain>:8080`.

## Dev mode

Runs the Vite dev server (hot reload), the API and the game server in watch mode with the source mounted, plus
Postgres and Redis, with the local defaults (and the root `.env` if there is one):

```sh
docker compose -f docker-compose.dev.yml up --build
```

The client is at http://127.0.0.1:3000 (`SURVEV_DEV_VITE_PORT` changes the host port), and the game server
uses ports 8001 and 9000-9063 on 127.0.0.1. `docker compose -f docker-compose.dev.yml down -v` resets the database.

## Link previews

Shared links get a preview card rendered by the API: `/stats/?...` and `/t/<code>` go through it (see the `Caddyfile`), and images come from `/api/og/`. The `og:image` URLs are built from `PUBLIC_URL`, so it has to be the site's public address.
