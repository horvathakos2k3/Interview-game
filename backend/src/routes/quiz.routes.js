import { Router } from "express";
import { submitQuiz } from "../controllers/quiz.controller.js";
import { mockAuth } from "../middleware/mockAuth.js";

const router = Router();

router.post("/submit", mockAuth, submitQuiz);

export default router;