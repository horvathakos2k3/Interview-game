import { Router } from "express";
import { explain, chatMessage } from "../controllers/ai.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";

const router = Router();

// Logged-in users can request an AI explanation
router.post("/explain", authenticate, explain);

// Logged-in users can chat with the AI tutor
router.post("/chat", authenticate, chatMessage);

export default router;