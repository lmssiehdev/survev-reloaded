import { drizzle } from "drizzle-orm/postgres";
import { env } from "../env.ts";
import { relations } from "./relations.ts";

// Drizzle's own Postgres driver, bundled in drizzle-orm; connects lazily, on the first query
export const db = drizzle({
    connection: { url: env.DATABASE_URL, idleTimeoutMillis: 60_000 },
    relations,
});
