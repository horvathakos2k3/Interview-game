import { pool } from "../config/db.js";

export const getQuestionsByCategoryName = async ({ categoryName, limit, random }) => {
  // ugyanaz a logika, mint eddig, csak repo-ban
  const orderBy = random ? "ORDER BY RANDOM()" : "ORDER BY q.created_at DESC";

  const questionsResult = await pool.query(
    `
    SELECT q.id, q.question_text, q.difficulty_level, q.explanation
    FROM questions q
    JOIN categories c ON q.category_id = c.id
    WHERE c.name = $1 AND q.is_active = true AND c.is_active = true
    ${orderBy}
    LIMIT $2
  `,
    [categoryName, limit]
  );

  // (Még N+1, de most a cél a struktúra. Kövi lépésben ezt kiváltjuk JOIN+json_agg-ra.)
  const questionsWithAnswers = await Promise.all(
    questionsResult.rows.map(async (q) => {
      const answersResult = await pool.query(
        `
        SELECT id, option_text, is_correct, option_order
        FROM answer_options
        WHERE question_id = $1
        ORDER BY option_order
      `,
        [q.id]
      );

      return { ...q, answers: answersResult.rows };
    })
  );

  return questionsWithAnswers;
};