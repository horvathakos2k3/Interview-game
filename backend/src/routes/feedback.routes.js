import { Router } from "express";
import {
  submitFeedback,
  getFeedback,
  editFeedback,
  removeFeedback,
  voteFeedback,
} from "../controllers/feedback.controller.js";
import { authenticate,
    optionalAuthenticate,
 } from "../middleware/auth.middleware.js";
import { requireAdmin } from "../middleware/admin.middleware.js";

const router = Router();

// Public list — optionalAuthenticate so logged-in users get has_voted set
router.get("/", optionalAuthenticate, getFeedback);

// Logged-in users can submit feedback
router.post("/", authenticate, submitFeedback);

// Logged-in users can toggle their vote
router.post("/:id/vote", authenticate, voteFeedback);

// Admin only — edit and delete
router.put("/:id", authenticate, requireAdmin, editFeedback);
router.delete("/:id", authenticate, requireAdmin, removeFeedback);

export default router;