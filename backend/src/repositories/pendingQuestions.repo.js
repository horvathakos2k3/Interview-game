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

// Az összes pending kérdés listája, kategória név és javasoló email-lel
// A 4 választ itt NEM kérjük le — az csak az edit/approve view-ban kell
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

// Egy konkrét pending kérdés a 4 válasszal, kategória + javasoló info-val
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

// Pending kérdés szerkesztése (admin által)
// A kérdés szöveges mezői + a 4 válasz cserélhető
export const updatePendingQuestion = async (
  id,
  { questionText, difficultyLevel, explanation, answers }
) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 1. A kérdés mezőinek frissítése
    const questionResult = await client.query(
      `
      UPDATE pending_questions
      SET question_text = $1,
          difficulty_level = $2,
          explanation = $3
      WHERE id = $4
      RETURNING id, question_text, difficulty_level, explanation, status
      `,
      [questionText, difficultyLevel, explanation, id]
    );

    if (questionResult.rowCount === 0) {
      await client.query("ROLLBACK");
      return null;
    }

    // 2. A meglévő válaszok törlése
    await client.query(
      "DELETE FROM pending_answer_options WHERE pending_question_id = $1",
      [id]
    );

    // 3. Az új válaszok beszúrása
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

// Pending kérdés elfogadása: áthelyezés questions + answer_options táblákba,
// törlés a pending táblákból
export const approvePendingQuestion = async (id) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 1. A pending kérdés + válaszai lekérése (FOR UPDATE: zárolja a sort
    //    a tranzakció idejére, hogy közben más ne módosítsa)
    const pendingResult = await client.query(
      `
      SELECT
        pq.id,
        pq.category_id,
        pq.question_text,
        pq.difficulty_level,
        pq.explanation,
        pq.submitted_by,
        u.email AS submitter_email,
        u.username AS submitter_username
      FROM pending_questions pq
      JOIN users u ON u.id = pq.submitted_by
      WHERE pq.id = $1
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

    // 2. Beszúrás a questions táblába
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

    // 3. Válaszok beszúrása az answer_options táblába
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

    // 4. A pending sor törlése
    //    A pending_answer_options magától törlődik az ON DELETE CASCADE miatt
    await client.query("DELETE FROM pending_questions WHERE id = $1", [id]);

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

// Pending kérdés elutasítása: törlés (a pending_answer_options magától CASCADE)
// A rejection_reason most nem kerül tárolásra, mert azonnal törlünk.
// A reason paramétert a controller használja a notification-höz (Fázis 5).
export const rejectPendingQuestion = async (id) => {
  const result = await pool.query(
    `
    DELETE FROM pending_questions
    WHERE id = $1
    RETURNING id, submitted_by
    `,
    [id]
  );

  return result.rows[0] || null;
};