import * as pendingRepo from "../repositories/pendingQuestions.repo.js";
import { pool } from "../config/db.js";

const MAX_PENDING_PER_USER = 10;


const validateQuestionPayload = (body) => {
  const { questionText, difficultyLevel, explanation, answers } = body;

  if (
    !questionText ||
    difficultyLevel === undefined ||
    !explanation ||
    !Array.isArray(answers)
  ) {
    return { error: "All fields are required" };
  }

  const trimmedQuestion = String(questionText).trim();
  const trimmedExplanation = String(explanation).trim();
  const difficulty = Number(difficultyLevel);

  if (!trimmedQuestion) return { error: "The question text cannot be empty" };
  if (!trimmedExplanation) return { error: "The explanation cannot be empty" };

  if (!Number.isInteger(difficulty) || difficulty < 1 || difficulty > 5) {
    return { error: "The difficulty level must be an integer between 1 and 5" };
  }

  if (answers.length !== 4) {
    return { error: "Exactly 4 answer options are required" };
  }

  const correctCount = answers.filter((a) => a.isCorrect === true).length;
  if (correctCount !== 1) {
    return { error: "Exactly one correct answer is required" };
  }

  const orders = answers.map((a) => Number(a.optionOrder)).sort();
  if (
    orders.length !== 4 ||
    orders[0] !== 1 ||
    orders[1] !== 2 ||
    orders[2] !== 3 ||
    orders[3] !== 4
  ) {
    return { error: "The answer options must have order numbers 1, 2, 3, 4" };
  }

  for (const a of answers) {
    if (!a.optionText || !String(a.optionText).trim()) {
      return { error: "None of the answer options can be empty" };
    }
  }

  const normalizedAnswers = answers.map((a) => ({
    optionText: String(a.optionText).trim(),
    isCorrect: Boolean(a.isCorrect),
    optionOrder: Number(a.optionOrder),
  }));

  return {
    data: {
      questionText: trimmedQuestion,
      difficultyLevel: difficulty,
      explanation: trimmedExplanation,
      answers: normalizedAnswers,
    },
  };
};


export const suggestQuestion = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { categoryId } = req.body;

    if (!categoryId) {
      return res
        .status(400)
        .json({ success: false, message: "The category is required" });
    }

    const validation = validateQuestionPayload(req.body);
    if (validation.error) {
      return res.status(400).json({ success: false, message: validation.error });
    }

    const categoryCheck = await pool.query(
      "SELECT id FROM categories WHERE id = $1 AND is_active = true LIMIT 1",
      [categoryId]
    );
    if (categoryCheck.rowCount === 0) {
      return res
        .status(404)
        .json({ success: false, message: "The specified category does not exist" });
    }

    const pendingCount = await pendingRepo.countPendingByUser(userId);
    if (pendingCount >= MAX_PENDING_PER_USER) {
      return res.status(429).json({
        success: false,
        message: `You have too many pending suggestions (maximum ${MAX_PENDING_PER_USER}). Please wait for the admin's decision on the previous ones.`,
      });
    }

    const created = await pendingRepo.createPendingQuestion({
      categoryId,
      submittedBy: userId,
      ...validation.data,
    });

    return res.status(201).json({
      success: true,
      message: "Thank you for your suggestion! The admin will review it.",
      data: { id: created.id, submittedAt: created.submitted_at },
    });
  } catch (err) {
    next(err);
  }
};


export const listPending = async (req, res, next) => {
  try {
    const items = await pendingRepo.listPendingQuestions();
    return res.json({
      success: true,
      data: { items, count: items.length },
    });
  } catch (err) {
    next(err);
  }
};


export const getPendingById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const pending = await pendingRepo.findPendingByIdWithOptions(id);
    if (!pending) {
      return res.status(404).json({
        success: false,
        message: "The question was not found",
      });
    }

    return res.json({ success: true, data: pending });
  } catch (err) {
    next(err);
  }
};

export const updatePending = async (req, res, next) => {
  try {
    const { id } = req.params;

    const validation = validateQuestionPayload(req.body);
    if (validation.error) {
      return res.status(400).json({ success: false, message: validation.error });
    }

    const updated = await pendingRepo.updatePendingQuestion(id, validation.data);

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: "The question was not found",
      });
    }

    return res.json({
      success: true,
      message: "The question was updated",
      data: updated,
    });
  } catch (err) {
    next(err);
  }
};


export const approvePending = async (req, res, next) => {
  try {
    const { id } = req.params;

    const result = await pendingRepo.approvePendingQuestion(id);

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "The question was not found",
      });
    }

    return res.json({
      success: true,
      message: "The question was approved and added to the questions",
      data: {
        newQuestionId: result.newQuestion.id,
        submitter: result.submitter,
      },
    });
  } catch (err) {
    next(err);
  }
};


export const rejectPending = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const trimmedReason = reason ? String(reason).trim() : "";
    if (!trimmedReason) {
      return res.status(400).json({
        success: false,
        message: "The reason for rejection must be provided",
      });
    }

    const deleted = await pendingRepo.rejectPendingQuestion(id, trimmedReason);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "The question was not found",
      });
    }


    return res.json({
      success: true,
      message: "The question was rejected",
      data: {
        rejectedId: deleted.id,
        submittedBy: deleted.submitted_by,
        reason: trimmedReason,
      },
    });
  } catch (err) {
    next(err);
  }
};


export const listMyPending = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const items = await pendingRepo.listMyPendingQuestions(userId);

    return res.json({
      success: true,
      data: { items, count: items.length },
    });
  } catch (err) {
    next(err);
  }
};


export const withdrawMyPending = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const withdrawn = await pendingRepo.withdrawPendingQuestion(id, userId);

    if (!withdrawn) {
      return res.status(404).json({
        success: false,
        message:
          "The suggestion was not found, or it can no longer be withdrawn (the admin has made a decision)",
      });
    }

    return res.json({
      success: true,
      message: "The suggestion has been withdrawn",
      data: { id: withdrawn.id },
    });
  } catch (err) {
    next(err);
  }
};