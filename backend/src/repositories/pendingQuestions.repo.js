import { pool } from "../config/db.js";

// ─────────────────────────────────────────────────────────────────────
// User műveletek
// ─────────────────────────────────────────────────────────────────────

// Megszámolja egy user "pending" státuszú javaslatait (limit check-hez)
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
export const createPendingQuestion = async ({
  categoryId,
  submittedBy,
  questionText,
  difficultyLevel,
  explanation,
  answers,
}) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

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

// Egy user saját javaslatai - minden státusszal (pending, approved, rejected)
export const listMyPendingQuestions = async (userId) => {
  const result = await pool.query(
    `
    SELECT
      pq.id,
      pq.question_text,
      pq.difficulty_level,
      pq.status,
      pq.rejection_reason,
      pq.submitted_at,
      pq.reviewed_at,
      c.name AS category_name,
      c.display_name AS category_display_name
    FROM pending_questions pq
    JOIN categories c ON c.id = pq.category_id
    WHERE pq.submitted_by = $1
    ORDER BY pq.submitted_at DESC
    `,
    [userId]
  );

  return result.rows;
};

// User visszavonja a saját pending javaslatát
// Csak akkor sikeres, ha:
//   - a sor az adott user-é
//   - státusza még 'pending' (approved/rejected már nem visszavonható)
export const withdrawPendingQuestion = async (id, userId) => {
  const result = await pool.query(
    `
    DELETE FROM pending_questions
    WHERE id = $1
      AND submitted_by = $2
      AND status = 'pending'
    RETURNING id
    `,
    [id, userId]
  );

  return result.rows[0] || null;
};

// ─────────────────────────────────────────────────────────────────────
// Admin műveletek
// ─────────────────────────────────────────────────────────────────────

// Pending kérdések listája (csak 'pending' státusszal)
export const listPendingQuestions = async () => {
  const result = await pool.query(
    `
    SELECT
      pq.id,
      pq.question_text,
      pq.difficulty_level,
      pq.explanation,
      pq.status,
      pq.submitted_at,
      c.id   AS category_id,
      c.name AS category_name,
      c.display_name AS category_display_name,
      u.id   AS submitter_id,
      u.email AS submitter_email,
      u.username AS submitter_username
    FROM pending_questions pq
    JOIN categories c ON c.id = pq.category_id
    JOIN users u ON u.id = pq.submitted_by
    WHERE pq.status = 'pending'
    ORDER BY pq.submitted_at ASC
    `
  );

  return result.rows;
};

// Egy konkrét pending kérdés a 4 válasszal
export const findPendingByIdWithOptions = async (id) => {
  const questionResult = await pool.query(
    `
    SELECT
      pq.id,
      pq.category_id,
      pq.question_text,
      pq.difficulty_level,
      pq.explanation,
      pq.status,
      pq.submitted_at,
      c.name AS category_name,
      c.display_name AS category_display_name,
      u.id   AS submitter_id,
      u.email AS submitter_email,
      u.username AS submitter_username
    FROM pending_questions pq
    JOIN categories c ON c.id = pq.category_id
    JOIN users u ON u.id = pq.submitted_by
    WHERE pq.id = $1
    LIMIT 1
    `,
    [id]
  );

  const pendingQuestion = questionResult.rows[0];
  if (!pendingQuestion) return null;

  const answersResult = await pool.query(
    `
    SELECT id, option_text, is_correct, option_order
    FROM pending_answer_options
    WHERE pending_question_id = $1
    ORDER BY option_order ASC
    `,
    [id]
  );

  return {
    ...pendingQuestion,
    answers: answersResult.rows,
  };
};

// Pending kérdés szerkesztése
export const updatePendingQuestion = async (
  id,
  { questionText, difficultyLevel, explanation, answers }
) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const questionResult = await client.query(
      `
      UPDATE pending_questions
      SET question_text = $1,
          difficulty_level = $2,
          explanation = $3
      WHERE id = $4
        AND status = 'pending'
      RETURNING id, question_text, difficulty_level, explanation, status
      `,
      [questionText, difficultyLevel, explanation, id]
    );

    if (questionResult.rowCount === 0) {
      await client.query("ROLLBACK");
      return null;
    }

    await client.query(
      "DELETE FROM pending_answer_options WHERE pending_question_id = $1",
      [id]
    );

    const insertedAnswers = [];
    for (const answer of answers) {
      const answerResult = await client.query(
        `
        INSERT INTO pending_answer_options
          (pending_question_id, option_text, is_correct, option_order)
        VALUES ($1, $2, $3, $4)
        RETURNING id, option_text, is_correct, option_order
        `,
        [id, answer.optionText, answer.isCorrect, answer.optionOrder]
      );
      insertedAnswers.push(answerResult.rows[0]);
    }

    await client.query("COMMIT");

    return {
      ...questionResult.rows[0],
      answers: insertedAnswers,
    };
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
};

// Pending kérdés elfogadása
// SOFT delete: a sort nem töröljük, csak status = 'approved'
// A kérdés átkerül a fő questions + answer_options táblákba
export const approvePendingQuestion = async (id) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // FOR UPDATE: zárolja a sort, csak 'pending' státuszú elfogadható
    const pendingResult = await client.query(
      `
      SELECT
        pq.id,
        pq.category_id,
        pq.question_text,
        pq.difficulty_level,
        pq.explanation,
        pq.submitted_by,
        pq.status,
        u.email AS submitter_email,
        u.username AS submitter_username
      FROM pending_questions pq
      JOIN users u ON u.id = pq.submitted_by
      WHERE pq.id = $1
        AND pq.status = 'pending'
      FOR UPDATE
      `,
      [id]
    );

    const pending = pendingResult.rows[0];
    if (!pending) {
      await client.query("ROLLBACK");
      return null;
    }

    const pendingAnswers = await client.query(
      `
      SELECT option_text, is_correct, option_order
      FROM pending_answer_options
      WHERE pending_question_id = $1
      ORDER BY option_order ASC
      `,
      [id]
    );

    // Beszúrás a questions táblába
    const newQuestionResult = await client.query(
      `
      INSERT INTO questions
        (category_id, question_text, difficulty_level, explanation, is_active)
      VALUES ($1, $2, $3, $4, true)
      RETURNING id, question_text, difficulty_level, explanation
      `,
      [
        pending.category_id,
        pending.question_text,
        pending.difficulty_level,
        pending.explanation,
      ]
    );

    const newQuestion = newQuestionResult.rows[0];

    // Válaszok beszúrása az answer_options táblába
    for (const a of pendingAnswers.rows) {
      await client.query(
        `
        INSERT INTO answer_options
          (question_id, option_text, is_correct, option_order)
        VALUES ($1, $2, $3, $4)
        `,
        [newQuestion.id, a.option_text, a.is_correct, a.option_order]
      );
    }

    // Soft delete: a pending sort státuszra állítjuk + reviewed_at
    await client.query(
      `
      UPDATE pending_questions
      SET status = 'approved',
          reviewed_at = CURRENT_TIMESTAMP
      WHERE id = $1
      `,
      [id]
    );

    await client.query("COMMIT");

    return {
      newQuestion,
      submitter: {
        id: pending.submitted_by,
        email: pending.submitter_email,
        username: pending.submitter_username,
      },
    };
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
};

// Pending kérdés elutasítása
// SOFT delete: a sort nem töröljük, csak status = 'rejected'
// rejection_reason mentve, hogy a user lássa az indokot
export const rejectPendingQuestion = async (id, reason) => {
  const result = await pool.query(
    `
    UPDATE pending_questions
    SET status = 'rejected',
        rejection_reason = $2,
        reviewed_at = CURRENT_TIMESTAMP
    WHERE id = $1
      AND status = 'pending'
    RETURNING id, submitted_by
    `,
    [id, reason]
  );

  return result.rows[0] || null;
};