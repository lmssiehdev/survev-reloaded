// Applies the drizzle migrations, `bun run db:migrate` from source and on container start from dist
// (the build copies src/db/drizzle to dist/drizzle, next to dist/migrate.js)
import { drizzle } from "drizzle-orm/postgres";
import { migrate } from "drizzle-orm/postgres/migrator";
import path from "node:path";
import { env } from "../env.ts";

const db = drizzle({ connection: { url: env.DATABASE_URL, max: 1 } });
try {
    await migrate(db, { migrationsFolder: path.resolve(import.meta.dirname, "drizzle") });
    console.log("Migrations applied successfully");
} finally {
    await db.$client.end();
}
