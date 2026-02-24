import { Router } from "express";
import { submitQuiz } from "../controllers/quiz.controller.js";

const router = Router();
router.post("/submit", submitQuiz);
export default router;