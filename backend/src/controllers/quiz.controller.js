import * as quizSessionsRepo from "../repositories/quizSessions.repo.js";
import { countCorrectAnswers } from "../repositories/questions.repo.js";
import { validateQuizSubmission } from "../validators/quiz.validator.js";
import { successResponse, errorResponse } from "../utils/response.js";

export const submitQuiz = async (req, res, next) => {
  try {
    const errors = validateQuizSubmission(req.body);

    if (errors.length > 0) {
      return errorResponse(res, `Validation failed: ${errors.join(", ")}`, 400);
    }

    const { categoryName, playerName, totalQuestions, timeSpent, sessionData } = req.body;
    const userId = req.user?.id || null;

    const score = await countCorrectAnswers(sessionData);

    const saved = await quizSessionsRepo.insertQuizSession({
      categoryName,
      playerName,
      score,
      totalQuestions,
      timeSpent,
      sessionData,
      userId,
    });

    return successResponse(
      res,
      {
        sessionId: saved.id,
        completedAt: saved.completed_at,
        score,
        totalQuestions,
        percentage: Math.round((score / totalQuestions) * 100),
      },
      "Quiz session saved successfully"
    );
  } catch (err) {
    next(err);
  }
};