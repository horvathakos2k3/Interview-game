import { Router } from "express";
import { getMyStats, getMyQuizHistory } from "../controllers/users.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";

const router = Router();

router.get("/me/stats", authenticate, getMyStats);
router.get("/me/history", authenticate, getMyQuizHistory);

export default router;