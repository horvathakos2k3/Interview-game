import pg from "pg";
import { env } from "./env.js";

const { Pool } = pg;

export const pool = new Pool({
  user: env.DB_USER,
  host: env.DB_HOST,
  database: env.DB_NAME,
  password: env.DB_PASSWORD,
  port: env.DB_PORT,
  // Managed Postgres providers require TLS. Enable via DB_SSL=true.
  // rejectUnauthorized:false accepts the provider's certificate chain
  // without a locally-installed CA (typical for Render/Railway/Neon).
  ssl: env.DB_SSL ? { rejectUnauthorized: false } : false,
});

// Without this handler, an error on an *idle* client (e.g. the database
// dropped the connection) bubbles up as an unhandled 'error' event on the
// pool and crashes the whole process. Log it and let the pool recover.
pool.on("error", (err) => {
  console.error("Unexpected error on idle Postgres client:", err);
});

pool.connect((err, client, release) => {
  if (err) console.error("❌ Database connection error:", err.stack);
  else {
    console.log("✅ Database connected successfully");
    release();
  }
});