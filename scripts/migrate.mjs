import { readdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { Client } from "pg";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is required to run database migrations.");
}

const migrationsDirectory = fileURLToPath(new URL("../src/db/migrations/", import.meta.url));
const client = new Client({ connectionString });
let connected = false;

try {
  await client.connect();
  connected = true;
  await client.query("SELECT pg_advisory_lock($1)", [72419031]);
  await client.query(`
    CREATE TABLE IF NOT EXISTS driflare_migrations (
      name text PRIMARY KEY,
      applied_at timestamptz NOT NULL DEFAULT now()
    )
  `);

  const applied = new Set(
    (await client.query("SELECT name FROM driflare_migrations")).rows.map((row) => row.name),
  );
  const files = (await readdir(migrationsDirectory))
    .filter((name) => name.endsWith(".sql"))
    .sort();

  for (const name of files) {
    if (applied.has(name)) continue;

    await client.query("BEGIN");
    try {
      const migration = await readFile(path.join(migrationsDirectory, name), "utf8");
      await client.query(migration);
      await client.query("INSERT INTO driflare_migrations (name) VALUES ($1)", [name]);
      await client.query("COMMIT");
      console.log(`Applied ${name}`);
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    }
  }

  console.log("Database migrations are up to date.");
} finally {
  if (connected) {
    await client.query("SELECT pg_advisory_unlock($1)", [72419031]).catch(() => undefined);
    await client.end();
  }
}
