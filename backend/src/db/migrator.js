import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { pool } from "../config/db.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Where the migration SQL files live.
//
// The default assumes local dev, where this file is at
// <repo>/backend/src/db/migrator.js and the migrations are at
// <repo>/database/migrations — so we walk three "../" up to the repo root.
//
// In Docker the layout differs (there is no repo root inside the image),
// so docker-compose.yml sets MIGRATIONS_DIR=/app/database/migrations
// explicitly. Whoever deploys elsewhere can point it wherever they want.
const MIGRATIONS_DIR =
  process.env.MIGRATIONS_DIR ||
  path.resolve(__dirname, "..", "..", "..", "database", "migrations");

// Bookkeeping table: one row per successfully applied migration.
// - filename is the unique key (so a migration can only run once);
// - checksum lets us detect if someone edited an already-applied migration,
//   which would silently break history in production;
// - applied_at is purely informational.
const ENSURE_MIGRATIONS_TABLE_SQL = `
  CREATE TABLE IF NOT EXISTS schema_migrations (
    filename    TEXT PRIMARY KEY,
    checksum    TEXT NOT NULL,
    applied_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );
`;

function sha256(text) {
  return crypto.createHash("sha256").update(text).digest("hex");
}

async function listMigrationFiles() {
  let entries;
  try {
    entries = await fs.readdir(MIGRATIONS_DIR);
  } catch (err) {
    // On a fresh setup the folder must exist. If it doesn't, that's a real
    // deployment problem — surface it clearly instead of silently no-oping.
    throw new Error(
      `Migrations directory not found at ${MIGRATIONS_DIR}: ${err.message}`
    );
  }

  return entries
    .filter((name) => name.endsWith(".sql"))
    // Numeric-prefix filenames (001_..., 002_...) sort correctly as strings.
    // If a filename ever breaks that convention, this is the line to revisit.
    .sort();
}

export async function runMigrations() {
  console.log("🗄️  Checking database migrations...");

  await pool.query(ENSURE_MIGRATIONS_TABLE_SQL);

  const files = await listMigrationFiles();
  const { rows: appliedRows } = await pool.query(
    "SELECT filename, checksum FROM schema_migrations"
  );
  const applied = new Map(appliedRows.map((r) => [r.filename, r.checksum]));

  let ranCount = 0;

  for (const filename of files) {
    const filePath = path.join(MIGRATIONS_DIR, filename);
    const sql = await fs.readFile(filePath, "utf8");
    const checksum = sha256(sql);

    if (applied.has(filename)) {
      // Migration already applied — verify its content hasn't drifted from
      // what we ran originally. Editing an applied migration is a
      // deployment-time bug (production and dev would diverge), so we fail
      // loudly rather than silently accept it.
      if (applied.get(filename) !== checksum) {
        throw new Error(
          `Migration ${filename} has been modified after it was applied. ` +
            `Create a new migration file instead of editing an old one.`
        );
      }
      continue;
    }

    console.log(`   → applying ${filename}`);

    // Wrap every migration in a transaction. If the SQL fails partway, the
    // whole file rolls back — the DB is never left in a half-migrated state.
    // We use a dedicated client (not pool.query) so BEGIN/COMMIT/ROLLBACK
    // all run on the SAME connection.
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await client.query(sql);
      await client.query(
        "INSERT INTO schema_migrations (filename, checksum) VALUES ($1, $2)",
        [filename, checksum]
      );
      await client.query("COMMIT");
      ranCount++;
    } catch (err) {
      await client.query("ROLLBACK");
      throw new Error(`Migration ${filename} failed: ${err.message}`);
    } finally {
      client.release();
    }
  }

  if (ranCount === 0) {
    console.log("✅ Database is up to date (no migrations to run).");
  } else {
    console.log(`✅ Applied ${ranCount} migration(s).`);
  }
}