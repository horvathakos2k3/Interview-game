import { Router } from "express";
import {
  getCategories,
  getQuestionsByCategory,
  getLeaderboardByCategory,
} from "../controllers/categories.controller.js";

const router = Router();

router.get("/", getCategories);
router.get("/:categoryName/questions", getQuestionsByCategory);
router.get("/:categoryName/leaderboard", getLeaderboardByCategory);

export default router;