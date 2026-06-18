import { pool } from "../config/db.js";

export const insertQuizSession = async ({
  categoryName,
  playerName,
  score,
  totalQuestions,
  timeSpent,
  sessionData,
  userId = null,
}) => {
  const result = await pool.query(
    `
    INSERT INTO quiz_sessions (
      category_id,
      user_id,
      player_name,
      score,
      total_questions,
      time_spent,
      session_data
    )
    VALUES (
      (SELECT id FROM categories WHERE name = $1),
      $2,
      $3,
      $4,
      $5,
      $6,
      $7
    )
    RETURNING id, completed_at
    `,
    [
      categoryName,
      userId,
      playerName,
      score,
      totalQuestions,
      timeSpent,
      JSON.stringify(sessionData),
    ]
  );

  return result.rows[0];
};
export const insertQuizSessionById = async ({
  categoryId,
  userId,
  playerName,
  score,
  totalQuestions,
  timeSpent,
}) => {
  const result = await pool.query(
    `
    INSERT INTO quiz_sessions (
      category_id,
      user_id,
      player_name,
      score,
      total_questions,
      time_spent
    )
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING id, completed_at
    `,
    [categoryId, userId, playerName, score, totalQuestions, timeSpent]
  );

  return result.rows[0];
};

export const getLeaderboardByCategoryName = async ({ categoryName, limit }) => {
  const result = await pool.query(
    `
    SELECT 
      player_name,
      score,
      total_questions,
      ROUND((score::numeric / total_questions) * 100, 1) AS percentage,
      time_spent,
      completed_at
    FROM quiz_sessions qs
    JOIN categories c ON qs.category_id = c.id
    WHERE c.name = $1
    ORDER BY percentage DESC, time_spent ASC
    LIMIT $2
    `,
    [categoryName, limit]
  );

  return result.rows;
};

export const getUserQuizHistory = async (userId) => {
  const result = await pool.query(
    `
    SELECT 
      qs.id,
      c.display_name AS category,
      qs.score,
      qs.total_questions,
      ROUND((qs.score::numeric / qs.total_questions) * 100, 1) AS percentage,
      qs.time_spent,
      qs.completed_at
    FROM quiz_sessions qs
    JOIN categories c ON qs.category_id = c.id
    WHERE qs.user_id = $1
    ORDER BY qs.completed_at DESC
    `,
    [userId]
  );

  return result.rows;
};