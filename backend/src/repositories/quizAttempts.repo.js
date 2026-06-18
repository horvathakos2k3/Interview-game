import { pool } from "../config/db.js";


export const createAttempt = async ({ userId, categoryId, questionIds }) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const attemptRes = await client.query(
      `
      INSERT INTO quiz_attempts (user_id, category_id, total_questions)
      VALUES ($1, $2, $3)
      RETURNING id, total_questions, status, started_at
      `,
      [userId, categoryId, questionIds.length]
    );

    const attempt = attemptRes.rows[0];

    for (let i = 0; i < questionIds.length; i++) {
      await client.query(
        `
        INSERT INTO quiz_attempt_questions (attempt_id, question_id, position)
        VALUES ($1, $2, $3)
        `,
        [attempt.id, questionIds[i], i + 1]
      );
    }

    await client.query("COMMIT");
    return attempt;
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
};


export const getAttemptForUser = async ({ attemptId, userId }) => {
  const result = await pool.query(
    `
    SELECT id, user_id, category_id, total_questions, status, score,
           time_spent, started_at, completed_at
    FROM quiz_attempts
    WHERE id = $1 AND user_id = $2
    `,
    [attemptId, userId]
  );

  return result.rows[0] || null;
};

export const recordAnswer = async ({ attemptId, questionId, answerId }) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const optRes = await client.query(
      `
      SELECT is_correct
      FROM answer_options
      WHERE id = $1 AND question_id = $2
      `,
      [answerId, questionId]
    );

    if (optRes.rowCount === 0) {
      await client.query("ROLLBACK");
      return { status: "invalid_answer" };
    }

    const isCorrect = optRes.rows[0].is_correct;


    const upd = await client.query(
      `
      UPDATE quiz_attempt_questions
      SET selected_answer_id = $3,
          is_correct = $4,
          answered_at = now()
      WHERE attempt_id = $1
        AND question_id = $2
        AND selected_answer_id IS NULL
        AND EXISTS (
          SELECT 1 FROM quiz_attempts a
          WHERE a.id = $1 AND a.status = 'in_progress'
        )
      `,
      [attemptId, questionId, answerId, isCorrect]
    );

    if (upd.rowCount === 0) {
      await client.query("ROLLBACK");
      return { status: "not_open" };
    }

    const reveal = await client.query(
      `
      SELECT ao.id AS correct_answer_id, q.explanation
      FROM answer_options ao
      JOIN questions q ON q.id = ao.question_id
      WHERE ao.question_id = $1 AND ao.is_correct = true
      LIMIT 1
      `,
      [questionId]
    );

    await client.query("COMMIT");

    return {
      status: "ok",
      correct: isCorrect,
      correctAnswerId: reveal.rows[0]?.correct_answer_id ?? null,
      explanation: reveal.rows[0]?.explanation ?? null,
    };
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
};

export const finalizeAttempt = async ({ attemptId, userId, timeSpent }) => {
  const result = await pool.query(
    `
    UPDATE quiz_attempts
    SET status = 'completed',
        score = (
          SELECT count(*) FILTER (WHERE is_correct)
          FROM quiz_attempt_questions
          WHERE attempt_id = $1
        ),
        time_spent = $3,
        completed_at = now()
    WHERE id = $1 AND user_id = $2 AND status = 'in_progress'
    RETURNING id, score, total_questions, category_id, completed_at
    `,
    [attemptId, userId, timeSpent]
  );

  return result.rows[0] || null;
};