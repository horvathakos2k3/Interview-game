import { Router } from "express";
import { suggestQuestion } from "../controllers/pendingQuestions.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";

const router = Router();

// POST /api/pending-questions
// Új kérdés javaslat beküldése (csak bejelentkezett user)
router.post("/", authenticate, suggestQuestion);

export default router;