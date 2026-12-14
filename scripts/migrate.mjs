
import { readdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { Client } from "pg";

// Prefer the direct connection for migrations.
// Fall back to DATABASE_URL if no direct connection is configured.
const connectionString =
  process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error(
    "DATABASE_URL_UNPOOLED or DATABASE_URL is required to run database migrations."
  );
}

const migrationsDirectory = fileURLToPath(
  new URL("../src/db/migrations/", import.meta.url)
);

const client = new Client({
  connectionString,
  connectionTimeoutMillis: 10000,
  application_name: "driflare-migrations",
});

let connected = false;
let lockAcquired = false;

try {
  await client.connect();
  connected = true;

  await client.query("SELECT pg_advisory_lock($1)", [72419031]);
  lockAcquired = true;

  await client.query(`
    CREATE TABLE IF NOT EXISTS driflare_migrations (
      name text PRIMARY KEY,
      applied_at timestamptz NOT NULL DEFAULT now()
    )
  `);

  const applied = new Set(
    (
      await client.query(
        "SELECT name FROM driflare_migrations"
      )
    ).rows.map((row) => row.name)
  );

  const files = (await readdir(migrationsDirectory))
    .filter((name) => name.endsWith(".sql"))
    .sort();

  if (files.length === 0) {
    console.log("No migration files were found.");
  }

  for (const name of files) {
    if (applied.has(name)) {
      console.log(`Already applied: ${name}`);
      continue;
    }

    console.log(`Applying: ${name}`);

    await client.query("BEGIN");

    try {
      const migration = await readFile(
        path.join(migrationsDirectory, name),
        "utf8"
      );

      await client.query(migration);

      await client.query(
        "INSERT INTO driflare_migrations (name) VALUES ($1)",
        [name]
      );

      await client.query("COMMIT");

      console.log(`Successfully applied: ${name}`);
    } catch (error) {
      await client.query("ROLLBACK");
      throw new Error(
        `Migration failed (${name}): ${error.message}`,
        { cause: error }
      );
    }
  }

  console.log("Database migrations completed successfully.");
} catch (error) {
  console.error("DATABASE MIGRATION FAILED:", error);
  process.exitCode = 1;
} finally {
  if (connected) {
    if (lockAcquired) {
      await client
        .query("SELECT pg_advisory_unlock($1)", [72419031])
        .catch(() => undefined);
    }

    await client.end();
  }
}
