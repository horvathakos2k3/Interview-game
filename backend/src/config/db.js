import pg from "pg";
import { env } from "./env.js";

const { Pool } = pg;

export const pool = new Pool({
  user: env.DB_USER,
  host: env.DB_HOST,
  database: env.DB_NAME,
  password: env.DB_PASSWORD,
  port: env.DB_PORT,
});

// opcionális: egyszeri teszt log
pool.connect((err, client, release) => {
  if (err) console.error("❌ Database connection error:", err.stack);
  else {
    console.log("✅ Database connected successfully");
    release();
  }
});