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

// Public list — newest first, with author, vote count, and whether
// the given user has voted (userId may be null for anonymous viewers).
export const listFeedback = async (userId = null) => {
  const result = await pool.query(
    `
    SELECT
      f.id,
      f.type,
      f.rating,
      f.message,
      f.created_at,
      f.updated_at,
      u.username AS author_name,
      COUNT(v.user_id)::int AS vote_count,
      COALESCE(BOOL_OR(v.user_id = $1), false) AS has_voted
    FROM feedback f
    JOIN users u ON u.id = f.user_id
    LEFT JOIN feedback_votes v ON v.feedback_id = f.id
    GROUP BY f.id, u.username
    ORDER BY f.created_at DESC
    `,
    [userId]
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

// Toggle a user's vote on a feedback: remove if it exists, add if not.
// Returns the new state: { voted, voteCount }.
export const toggleVote = async (feedbackId, userId) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Try to remove an existing vote first
    const deleted = await client.query(
      `DELETE FROM feedback_votes WHERE feedback_id = $1 AND user_id = $2`,
      [feedbackId, userId]
    );

    let voted;
    if (deleted.rowCount > 0) {
      voted = false; // there was a vote, now removed
    } else {
      await client.query(
        `INSERT INTO feedback_votes (feedback_id, user_id) VALUES ($1, $2)`,
        [feedbackId, userId]
      );
      voted = true; // no vote before, now added
    }

    const countResult = await client.query(
      `SELECT COUNT(*)::int AS count FROM feedback_votes WHERE feedback_id = $1`,
      [feedbackId]
    );

    await client.query("COMMIT");

    return { voted, voteCount: countResult.rows[0].count };
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
};

// ─── Comments ───

// List all comments for a feedback, oldest first, with author name
export const listComments = async (feedbackId) => {
  const result = await pool.query(
    `
    SELECT
      c.id,
      c.feedback_id,
      c.message,
      c.created_at,
      c.user_id,
      u.username AS author_name
    FROM feedback_comments c
    JOIN users u ON u.id = c.user_id
    WHERE c.feedback_id = $1
    ORDER BY c.created_at ASC
    `,
    [feedbackId]
  );

  return result.rows;
};

// Add a comment, returning it with the author name already joined in
export const createComment = async ({ feedbackId, userId, message }) => {
  const inserted = await pool.query(
    `
    INSERT INTO feedback_comments (feedback_id, user_id, message)
    VALUES ($1, $2, $3)
    RETURNING id, feedback_id, message, created_at, user_id
    `,
    [feedbackId, userId, message]
  );

  const row = inserted.rows[0];

  const author = await pool.query(
    `SELECT username FROM users WHERE id = $1`,
    [userId]
  );

  return { ...row, author_name: author.rows[0]?.username || null };
};

// Fetch a single comment (used to check ownership before deleting)
export const getCommentById = async (commentId) => {
  const result = await pool.query(
    `SELECT id, user_id FROM feedback_comments WHERE id = $1`,
    [commentId]
  );

  return result.rows[0] || null;
};

// Delete a comment by id. Returns true if a row was removed.
export const deleteComment = async (commentId) => {
  const result = await pool.query(
    `DELETE FROM feedback_comments WHERE id = $1`,
    [commentId]
  );

  return result.rowCount > 0;
};

// Count feedback submitted by a user within the last `hours` hours
export const countRecentFeedbackByUser = async (userId, hours) => {
  const result = await pool.query(
    `
    SELECT COUNT(*)::int AS count
    FROM feedback
    WHERE user_id = $1
      AND created_at > NOW() - ($2 * INTERVAL '1 hour')
    `,
    [userId, hours]
  );

  return result.rows[0].count;
};

// Count comments posted by a user within the last `hours` hours
export const countRecentCommentsByUser = async (userId, hours) => {
  const result = await pool.query(
    `
    SELECT COUNT(*)::int AS count
    FROM feedback_comments
    WHERE user_id = $1
      AND created_at > NOW() - ($2 * INTERVAL '1 hour')
    `,
    [userId, hours]
  );

  return result.rows[0].count;
};  