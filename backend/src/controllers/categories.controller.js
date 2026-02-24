import * as categoriesRepo from "../repositories/categories.repo.js";
import * as questionsRepo from "../repositories/questions.repo.js";
import * as quizSessionsRepo from "../repositories/quizSessions.repo.js";

export const getCategories = async (req, res, next) => {
  try {
    const rows = await categoriesRepo.getActiveCategoriesWithCounts();
    res.json({ success: true, data: rows, count: rows.length });
  } catch (err) {
    next(err);
  }
};

export const getQuestionsByCategory = async (req, res, next) => {
  try {
    const { categoryName } = req.params;
    const limit = Number(req.query.limit || 10);
    const random = String(req.query.random ?? "true") === "true";

    const rows = await questionsRepo.getQuestionsByCategoryName({
      categoryName,
      limit,
      random,
    });

    if (rows.length === 0) {
      return res
        .status(404)
        .json({ success: false, message: `No questions found for category: ${categoryName}` });
    }

    res.json({ success: true, data: rows, count: rows.length, category: categoryName });
  } catch (err) {
    next(err);
  }
};

export const getLeaderboardByCategory = async (req, res, next) => {
  try {
    const { categoryName } = req.params;
    const limit = Number(req.query.limit || 10);

    const rows = await quizSessionsRepo.getLeaderboardByCategoryName({ categoryName, limit });

    res.json({ success: true, data: rows, count: rows.length, category: categoryName });
  } catch (err) {
    next(err);
  }
};