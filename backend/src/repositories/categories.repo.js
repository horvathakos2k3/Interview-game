import { pool } from "../config/db.js";

export const getActiveCategoriesWithCounts = async () => {
  const result = await pool.query(`
    SELECT 
      id, name, display_name, description, icon, color, is_active,
      (SELECT COUNT(*) FROM questions WHERE category_id = categories.id AND is_active = true) as question_count
    FROM categories
    WHERE is_active = true
    ORDER BY display_name
  `);
  return result.rows;
};

export const getCategoryByName = async (name) => {
  const result = await pool.query(
    `
    SELECT id, name, display_name
    FROM categories
    WHERE name = $1
      AND is_active = true
    LIMIT 1
    `,
    [name]
  );

  return result.rows[0] || null;
};

export const createCategoryWithQuestions = async ({
  name,
  displayName,
  description,
  icon,
  color,
  questions,
}) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const catRes = await client.query(
      `
      INSERT INTO categories (name, display_name, description, icon, color)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id, name, display_name, description, icon, color, is_active, created_at
      `,
      [name, displayName, description ?? null, icon, color]
    );
    const category = catRes.rows[0];

    for (const q of questions) {
      const qRes = await client.query(
        `
        INSERT INTO questions (category_id, question_text, difficulty_level, explanation)
        VALUES ($1, $2, $3, $4)
        RETURNING id
        `,
        [category.id, q.questionText, q.difficultyLevel ?? 1, q.explanation]
      );
      const questionId = qRes.rows[0].id;

      for (let i = 0; i < q.answers.length; i++) {
        const a = q.answers[i];
        await client.query(
          `
          INSERT INTO answer_options (question_id, option_text, is_correct, option_order)
          VALUES ($1, $2, $3, $4)
          `,
          [questionId, a.optionText, Boolean(a.isCorrect), i + 1]
        );
      }
    }

    await client.query("COMMIT");
    return { ...category, questionCount: questions.length };
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
};

export const deactivateCategory = async (categoryId) => {
  const result = await pool.query(
    `
    UPDATE categories
    SET is_active = false, updated_at = CURRENT_TIMESTAMP
    WHERE id = $1 AND is_active = true
    RETURNING id, name, display_name, is_active
    `,
    [categoryId]
  );

  return result.rows[0] || null;
};

export const updateCategory = async (categoryId, { displayName, description, icon, color }) => {
  const result = await pool.query(
    `
    UPDATE categories
    SET display_name = COALESCE($2, display_name),
        description  = COALESCE($3, description),
        icon         = COALESCE($4, icon),
        color        = COALESCE($5, color),
        updated_at   = CURRENT_TIMESTAMP
    WHERE id = $1 AND is_active = true
    RETURNING id, name, display_name, description, icon, color, is_active
    `,
    [categoryId, displayName ?? null, description ?? null, icon ?? null, color ?? null]
  );
  return result.rows[0] || null;
};