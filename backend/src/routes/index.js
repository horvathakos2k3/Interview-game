import { Router } from "express";
import healthRoutes from "./health.routes.js";
import categoryRoutes from "./categories.routes.js";
import quizRoutes from "./quiz.routes.js";
import usersRoutes from "./users.routes.js";
import authRoutes from "./auth.routes.js";
import adminRoutes from "./admin.routes.js";
import pendingQuestionsRoutes from "./pendingQuestions.routes.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { requireAdmin } from "../middleware/admin.middleware.js";
import feedbackRoutes from "./feedback.routes.js";
import aiRoutes from "./ai.routes.js";
const router = Router();

router.use("/health", healthRoutes);
router.use("/categories", categoryRoutes);
router.use("/quiz", quizRoutes);
router.use("/users", usersRoutes);
router.use("/auth", authRoutes);
router.use("/admin", adminRoutes);
router.use("/pending-questions", pendingQuestionsRoutes);
router.use("/feedback", feedbackRoutes);
router.use("/ai", aiRoutes);

router.get("/admin/test", authenticate, requireAdmin, (req, res) => {
  res.json({
    success: true,
    message: "Admin access OK",
    user: req.user,
  });
});

export default router;