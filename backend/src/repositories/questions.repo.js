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

export const getQuizQuestionsByCategory = async ({ categoryName, limit }) => {
  const result = await pool.query(
    `
    SELECT
      q.id,
      q.question_text,
      q.difficulty_level,
      json_agg(
        json_build_object(
          'id', ao.id,
          'option_text', ao.option_text,
          'option_order', ao.option_order
        )
        ORDER BY RANDOM()
      ) AS answers
    FROM questions q
    JOIN categories c ON q.category_id = c.id
    JOIN answer_options ao ON ao.question_id = q.id
    WHERE c.name = $1
      AND q.is_active = true
      AND c.is_active = true
    GROUP BY q.id, q.question_text, q.difficulty_level
    ORDER BY RANDOM()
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

export const createQuestion = async ({
  categoryId,
  questionText,
  difficultyLevel = 1,
  explanation,
}) => {
  const result = await pool.query(
    `
    INSERT INTO questions (
      category_id,
      question_text,
      difficulty_level,
      explanation
    )
    VALUES ($1, $2, $3, $4)
    RETURNING id, category_id, question_text, difficulty_level, explanation, is_active, created_at, updated_at
    `,
    [categoryId, questionText, difficultyLevel, explanation]
  );

  return result.rows[0];
};

export const createAnswerOption = async ({
  questionId,
  optionText,
  isCorrect = false,
  optionOrder,
}) => {
  const result = await pool.query(
    `
    INSERT INTO answer_options (
      question_id,
      option_text,
      is_correct,
      option_order
    )
    VALUES ($1, $2, $3, $4)
    RETURNING id, question_id, option_text, is_correct, option_order, created_at
    `,
    [questionId, optionText, isCorrect, optionOrder]
  );

  return result.rows[0];
};

export const deleteQuestionById = async (questionId) => {
  const result = await pool.query(
    `
    DELETE FROM questions
    WHERE id = $1
    RETURNING id, question_text
    `,
    [questionId]
  );

  return result.rows[0] || null;
};

export const updateQuestionById = async ({
  questionId,
  questionText,
  difficultyLevel,
  explanation,
}) => {
  const result = await pool.query(
    `
    UPDATE questions
    SET
      question_text = $2,
      difficulty_level = $3,
      explanation = $4,
      updated_at = CURRENT_TIMESTAMP
    WHERE id = $1
    RETURNING id, category_id, question_text, difficulty_level, explanation, updated_at
    `,
    [questionId, questionText, difficultyLevel, explanation]
  );

  return result.rows[0] || null;
};

export const updateAnswerOptionById = async ({
  answerId,
  optionText,
  isCorrect,
  optionOrder,
}) => {
  const result = await pool.query(
    `
    UPDATE answer_options
    SET
      option_text = $2,
      is_correct = $3,
      option_order = $4
    WHERE id = $1
    RETURNING id, question_id, option_text, is_correct, option_order
    `,
    [answerId, optionText, isCorrect, optionOrder]
  );

  return result.rows[0] || null;
};