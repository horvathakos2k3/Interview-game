import { pool } from "../config/db.js";

// Create a new feedback entry
export const createFeedback = async ({ userId, type, rating, message }) => {
  const result = await pool.query(
    `
    INSERT INTO feedback (user_id, type, rating, message)
    VALUES ($1, $2, $3, $4)
    RETURNING id, user_id, type, rating, message, created_at, updated_at
    `,
    [userId, type, rating, message]
  );

  return result.rows[0];
};

// Public list — newest first, with the submitter's username joined in
export const listFeedback = async () => {
  const result = await pool.query(
    `
    SELECT
      f.id,
      f.type,
      f.rating,
      f.message,
      f.created_at,
      f.updated_at,
      u.username AS author_name
    FROM feedback f
    JOIN users u ON u.id = f.user_id
    ORDER BY f.created_at DESC
    `
  );

  return result.rows;
};

// Admin: update a feedback's editable fields, stamp updated_at
export const updateFeedback = async (id, { type, rating, message }) => {
  const result = await pool.query(
    `
    UPDATE feedback
    SET type = $1,
        rating = $2,
        message = $3,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = $4
    RETURNING id, user_id, type, rating, message, created_at, updated_at
    `,
    [type, rating, message, id]
  );

  return result.rows[0] || null;
};

// Admin: delete a feedback by id. Returns true if a row was removed.
export const deleteFeedback = async (id) => {
  const result = await pool.query(
    `DELETE FROM feedback WHERE id = $1`,
    [id]
  );

  return result.rowCount > 0;
};