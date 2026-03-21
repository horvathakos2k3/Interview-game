import { pool } from "../config/db.js";

export const getQuestionsByCategoryName = async ({ categoryName, limit, random }) => {
  const orderBy = random ? "RANDOM()" : "q.created_at DESC";

  const result = await pool.query(
    `
    SELECT
      q.id,
      q.question_text,
      q.difficulty_level,
      q.explanation,
      json_agg(
        json_build_object(
          'id', ao.id,
          'option_text', ao.option_text,
          'option_order', ao.option_order,
          'is_correct', ao.is_correct
        )
        ORDER BY ao.option_order
      ) AS answers
    FROM questions q
    JOIN categories c ON q.category_id = c.id
    JOIN answer_options ao ON ao.question_id = q.id
    WHERE c.name = $1
      AND q.is_active = true
      AND c.is_active = true
    GROUP BY q.id, q.question_text, q.difficulty_level, q.explanation, q.created_at
    ORDER BY ${orderBy}
    LIMIT $2
    `,
    [categoryName, limit]
  );

  return result.rows;
};

export const countCorrectAnswers = async (answersMap) => {
  const answerIds = Object.values(answersMap)
    .map((a) => a?.answerId)
    .filter(Boolean);

  if (answerIds.length === 0) return 0;

  const result = await pool.query(
    `
    SELECT COUNT(*)::int AS correct
    FROM answer_options
    WHERE id = ANY($1)
      AND is_correct = true
    `,
    [answerIds]
  );

  return result.rows[0]?.correct || 0;
};