import * as quizSessionsRepo from "../repositories/quizSessions.repo.js";
import { getQuizQuestionsByCategory } from "../repositories/questions.repo.js";
import { getCategoryByName } from "../repositories/categories.repo.js";
import {
  createAttempt,
  getAttemptForUser,
  recordAnswer,
  finalizeAttempt,
} from "../repositories/quizAttempts.repo.js";
import { successResponse, errorResponse } from "../utils/response.js";

export const startQuiz = async (req, res, next) => {
  try {
    const { categoryName } = req.body;
    const count = Number(req.body.count ?? 10);

    if (
      !categoryName ||
      typeof categoryName !== "string" ||
      !categoryName.trim()
    ) {
      return errorResponse(res, "categoryName is required", 400);
    }
    if (!Number.isInteger(count) || count < 1 || count > 50) {
      return errorResponse(res, "count must be an integer between 1 and 50", 400);
    }

    const category = await getCategoryByName(categoryName.trim());
    if (!category) {
      return errorResponse(res, "Category not found", 404);
    }

    const questions = await getQuizQuestionsByCategory({
      categoryName: category.name,
      limit: count,
    });

    if (questions.length === 0) {
      return errorResponse(res, "No questions available for this category", 404);
    }

    const attempt = await createAttempt({
      userId: req.user.id,
      categoryId: category.id,
      questionIds: questions.map((q) => q.id),
    });

    return successResponse(
      res,
      {
        attemptId: attempt.id,
        totalQuestions: questions.length,
        questions,
      },
      "Quiz started"
    );
  } catch (err) {
    next(err);
  }
};

export const answerQuestion = async (req, res, next) => {
  try {
    const { attemptId, questionId, answerId } = req.body;

    if (!attemptId || !questionId || !answerId) {
      return errorResponse(
        res,
        "attemptId, questionId and answerId are required",
        400
      );
    }

    const attempt = await getAttemptForUser({
      attemptId,
      userId: req.user.id,
    });

    if (!attempt) {
      return errorResponse(res, "Attempt not found", 404);
    }
    if (attempt.status !== "in_progress") {
      return errorResponse(res, "This quiz is already completed", 409);
    }

    const result = await recordAnswer({ attemptId, questionId, answerId });

    if (result.status === "invalid_answer") {
      return errorResponse(res, "Invalid answer for this question", 400);
    }
    if (result.status === "not_open") {
      return errorResponse(
        res,
        "This question was already answered or the quiz is closed",
        409
      );
    }

    return successResponse(
      res,
      {
        correct: result.correct,
        correctAnswerId: result.correctAnswerId,
        explanation: result.explanation,
      },
      "Answer recorded"
    );
  } catch (err) {
    next(err);
  }
};

export const submitQuiz = async (req, res, next) => {
  try {
    const { attemptId } = req.body;
    const timeSpent = Number(req.body.timeSpent ?? 0);

    if (!attemptId) {
      return errorResponse(res, "attemptId is required", 400);
    }
    if (!Number.isInteger(timeSpent) || timeSpent < 0) {
      return errorResponse(res, "timeSpent must be a non-negative integer", 400);
    }

    const attempt = await getAttemptForUser({ attemptId, userId: req.user.id });
    if (!attempt) {
      return errorResponse(res, "Attempt not found", 404);
    }

    const finalized = await finalizeAttempt({
      attemptId,
      userId: req.user.id,
      timeSpent,
    });

    if (!finalized) {
      return errorResponse(res, "This quiz is already completed", 409);
    }


    await quizSessionsRepo.insertQuizSessionById({
      categoryId: finalized.category_id,
      userId: req.user.id,
      playerName: req.user.username,
      score: finalized.score,
      totalQuestions: finalized.total_questions,
      timeSpent,
    });

    return successResponse(
      res,
      {
        score: finalized.score,
        totalQuestions: finalized.total_questions,
        percentage: Math.round(
          (finalized.score / finalized.total_questions) * 100
        ),
      },
      "Quiz completed"
    );
  } catch (err) {
    next(err);
  }
};