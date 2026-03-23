import { Router } from "express";
import healthRoutes from "./health.routes.js";
import categoryRoutes from "./categories.routes.js";
import quizRoutes from "./quiz.routes.js";
import usersRoutes from "./users.routes.js";
const router = Router();
import authRoutes from "./auth.routes.js";

router.use("/health", healthRoutes);
router.use("/categories", categoryRoutes);
router.use("/quiz", quizRoutes);
router.use("/users", usersRoutes);
router.use("/auth", authRoutes);
export default router;