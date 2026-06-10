import { Router } from "express";
import {
  submitFeedback,
  getFeedback,
  editFeedback,
  removeFeedback,
} from "../controllers/feedback.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { requireAdmin } from "../middleware/admin.middleware.js";

const router = Router();

// Public — anyone can read the feedback wall on the home page
router.get("/", getFeedback);

// Logged-in users can submit feedback
router.post("/", authenticate, submitFeedback);

// Admin only — edit and delete
router.put("/:id", authenticate, requireAdmin, editFeedback);
router.delete("/:id", authenticate, requireAdmin, removeFeedback);

export default router;