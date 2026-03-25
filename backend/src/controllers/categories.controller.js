import * as categoriesRepo from "../repositories/categories.repo.js";
import * as questionsRepo from "../repositories/questions.repo.js";
import * as quizSessionsRepo from "../repositories/quizSessions.repo.js";
import { successResponse, errorResponse } from "../utils/response.js";

export const getCategories = async (req, res, next) => {
  try {
    const rows = await categoriesRepo.getActiveCategoriesWithCounts();

    return successResponse(
      res,
      {
        items: rows,
        count: rows.length,
      },
      "Categories fetched successfully"
    );
  } catch (err) {
    next(err);
  }
};

export const getQuestionsByCategory = async (req, res, next) => {
  try {
        const { categoryName } = req.params;
        const limit = Number(req.query.limit || 10);
        const random = String(req.query.random ?? "true") === "true";

        if (!Number.isInteger(limit) || limit < 1 || limit > 50) {
          return errorResponse(res, "A limit értékének 1 és 50 közötti egész számnak kell lennie", 400);
        }

    const rows = await questionsRepo.getQuestionsByCategoryName({
      categoryName,
      limit,
      random,
    });

    if (rows.length === 0) {
      return errorResponse(res, `No questions found for category: ${categoryName}`, 404);
    }

    return successResponse(
      res,
      {
        items: rows,
        count: rows.length,
        category: categoryName,
      },
      "Questions fetched successfully"
    );
  } catch (err) {
    next(err);
  }
};

export const getLeaderboardByCategory = async (req, res, next) => {
  try {
    const { categoryName } = req.params;
    const limit = Number(req.query.limit || 10);

    if (!Number.isInteger(limit) || limit < 1 || limit > 50) {
  return errorResponse(
    res,
    "A limit értékének 1 és 50 közötti egész számnak kell lennie",
    400
  );
}

    const rows = await quizSessionsRepo.getLeaderboardByCategoryName({
      categoryName,
      limit,
    });

    return successResponse(
      res,
      {
        items: rows,
        count: rows.length,
        category: categoryName,
      },
      "Leaderboard fetched successfully"
    );
  } catch (err) {
    next(err);
  }
};