import * as quizSessionsRepo from "../repositories/quizSessions.repo.js";

export const submitQuiz = async (req, res, next) => {
  try {
    const { categoryName, playerName, score, totalQuestions, timeSpent, sessionData } = req.body;

    const saved = await quizSessionsRepo.insertQuizSession({
      categoryName,
      playerName,
      score,
      totalQuestions,
      timeSpent,
      sessionData,
    });

    res.json({
      success: true,
      message: "Quiz session saved successfully",
      data: {
        sessionId: saved.id,
        completedAt: saved.completed_at,
        score,
        totalQuestions,
        percentage: Math.round((score / totalQuestions) * 100),
      },
    });
  } catch (err) {
    next(err);
  }
};