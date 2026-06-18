import { Router } from "express";
import {
  createQuestion, deleteQuestion, updateQuestion,
  createCategory, deleteCategory, updateCategory,
} from "../controllers/admin.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { requireAdmin } from "../middleware/admin.middleware.js";

const router = Router();

router.post("/questions", authenticate, requireAdmin, createQuestion);
router.delete("/questions/:questionId", authenticate, requireAdmin, deleteQuestion);
router.put("/questions/:questionId", authenticate, requireAdmin, updateQuestion);

router.post("/categories", authenticate, requireAdmin, createCategory);
router.delete("/categories/:categoryId", authenticate, requireAdmin, deleteCategory);
router.put("/categories/:categoryId", authenticate, requireAdmin, updateCategory);
export default router;