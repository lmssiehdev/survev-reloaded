import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres";
import { env } from "../env.ts";

// drops and recreates the database in DATABASE_URL, connecting to the "postgres" database as the same user
const url = new URL(env.DATABASE_URL);
const name = url.pathname.slice(1);
const owner = decodeURIComponent(url.username);
url.pathname = "/postgres";

const db = drizzle({ connection: { url: url.toString(), max: 1 } });

try {
    await db.execute(sql`SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname = ${name}`);
    await db.execute(sql`DROP DATABASE IF EXISTS ${sql.identifier(name)}`);
    await db.execute(sql`CREATE DATABASE ${sql.identifier(name)} OWNER ${sql.identifier(owner)}`);
    console.log("Database wiped successfully");
} catch (error) {
    console.error("Error dropping database:", error);
} finally {
    await db.$client.end();
}
