import { pool } from "../config/db.js";

export const findUserByEmail = async (email) => {
  const result = await pool.query(
    `
    SELECT id, email, username, password_hash, role
    FROM users
    WHERE email = $1
    LIMIT 1
    `,
    [email]
  );

  return result.rows[0] || null;
};

export const createUser = async ({
  email,
  username,
  passwordHash,
  role = "user",
}) => {
  const result = await pool.query(
    `
    INSERT INTO users (email, username, password_hash, role)
    VALUES ($1, $2, $3, $4)
    RETURNING id, email, username, role, created_at
    `,
    [email, username, passwordHash, role]
  );

  return result.rows[0];
};