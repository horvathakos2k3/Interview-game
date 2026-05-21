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

// Firebase user lekérése firebase_uid alapján
export const findUserByFirebaseUid = async (firebaseUid) => {
  const result = await pool.query(
    `
    SELECT id, email, username, role, firebase_uid
    FROM users
    WHERE firebase_uid = $1
    LIMIT 1
    `,
    [firebaseUid]
  );

  return result.rows[0] || null;
};

// Firebase user létrehozása (password_hash nélkül)
export const createFirebaseUser = async ({
  email,
  username,
  firebaseUid,
  role = "user",
}) => {
  const result = await pool.query(
    `
    INSERT INTO users (email, username, firebase_uid, role)
    VALUES ($1, $2, $3, $4)
    RETURNING id, email, username, role, firebase_uid, created_at
    `,
    [email, username, firebaseUid, role]
  );

  return result.rows[0];
};