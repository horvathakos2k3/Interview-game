import { Router } from "express";
import {
  getCategories,
  getQuestionsByCategory,
  getLeaderboardByCategory,
} from "../controllers/categories.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { requireAdmin } from "../middleware/admin.middleware.js";

const router = Router();

router.get("/", getCategories);
router.get(
  "/:categoryName/questions",
  authenticate,
  requireAdmin,
  getQuestionsByCategory
);
router.get("/:categoryName/leaderboard", getLeaderboardByCategory);

export default router;