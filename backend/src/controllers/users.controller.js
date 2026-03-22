import * as usersRepo from "../repositories/users.repo.js";
import * as quizSessionsRepo from "../repositories/quizSessions.repo.js";
import { successResponse, errorResponse } from "../utils/response.js";

export const getMyStats = async (req, res, next) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return errorResponse(res, "Unauthorized", 401);
    }

    const stats = await usersRepo.getUserStats(userId);

    return successResponse(res, stats, "User stats fetched successfully");
  } catch (err) {
    next(err);
  }
};

export const getMyQuizHistory = async (req, res, next) => {
  try {
    const userId = req.user?.id;

    const history = await quizSessionsRepo.getUserQuizHistory(userId);

    res.json({
      success: true,
      data: history,
    });
  } catch (err) {
    next(err);
  }
};