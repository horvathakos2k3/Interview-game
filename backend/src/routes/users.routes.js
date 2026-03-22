import { Router } from "express";
import { getMyStats, getMyQuizHistory } from "../controllers/users.controller.js";
import { mockAuth } from "../middleware/mockAuth.js";

const router = Router();

router.get("/me/stats", mockAuth, getMyStats);
router.get("/me/history", mockAuth, getMyQuizHistory);

export default router;