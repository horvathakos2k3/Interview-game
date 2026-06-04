import { pool } from "../config/db.js";

// Megszámolja egy user "pending" státuszú javaslatait
// (a limit check-hez kell — max 10 függőben lévő javaslat per user)
export const countPendingByUser = async (userId) => {
  const result = await pool.query(
    `
    SELECT COUNT(*) AS count
    FROM pending_questions
    WHERE submitted_by = $1
      AND status = 'pending'
    `,
    [userId]
  );

  return Number(result.rows[0].count);
};

// Új pending kérdés beszúrása a 4 válaszlehetőséggel együtt
// Tranzakcióban fut: vagy minden sikerül, vagy semmi
export const createPendingQuestion = async ({
  categoryId,
  submittedBy,
  questionText,
  difficultyLevel,
  explanation,
  answers, // [{ optionText, isCorrect, optionOrder }, ...]
}) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 1. A pending_questions sor beszúrása
    const questionResult = await client.query(
      `
      INSERT INTO pending_questions
        (category_id, submitted_by, question_text, difficulty_level, explanation)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id, category_id, submitted_by, question_text,
                difficulty_level, explanation, status, submitted_at
      `,
      [categoryId, submittedBy, questionText, difficultyLevel, explanation]
    );

    const pendingQuestion = questionResult.rows[0];

    // 2. A 4 válaszlehetőség beszúrása
    const insertedAnswers = [];
    for (const answer of answers) {
      const answerResult = await client.query(
        `
        INSERT INTO pending_answer_options
          (pending_question_id, option_text, is_correct, option_order)
        VALUES ($1, $2, $3, $4)
        RETURNING id, option_text, is_correct, option_order
        `,
        [
          pendingQuestion.id,
          answer.optionText,
          answer.isCorrect,
          answer.optionOrder,
        ]
      );
      insertedAnswers.push(answerResult.rows[0]);
    }

    await client.query("COMMIT");

    return {
      ...pendingQuestion,
      answers: insertedAnswers,
    };
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
};