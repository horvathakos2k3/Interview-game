import { pool } from "../config/db.js";

export const getUserStats = async (userId) => {
  const result = await pool.query(
    `
    SELECT
      COUNT(*) AS total_quizzes,
      COALESCE(AVG((score::float / total_questions) * 100), 0) AS avg_percentage,
      COALESCE(MAX((score::float / total_questions) * 100), 0) AS best_percentage,
      COALESCE(MIN(time_spent), 0) AS fastest_time
    FROM quiz_sessions
    WHERE user_id = $1
    `,
    [userId]
  );

  return result.rows[0];
};