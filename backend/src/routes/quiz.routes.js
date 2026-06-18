import { Router } from "express";
import {
  startQuiz,
  answerQuestion,
  submitQuiz,
} from "../controllers/quiz.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";

const router = Router();

router.post("/start", authenticate, startQuiz);
router.post("/answer", authenticate, answerQuestion);
router.post("/submit", authenticate, submitQuiz);

export default router;