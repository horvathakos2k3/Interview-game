import { Router } from "express";
import {
  submitFeedback,
  getFeedback,
  editFeedback,
  removeFeedback,
  voteFeedback,
  getComments,
  addComment,
  removeComment,
} from "../controllers/feedback.controller.js";
import { authenticate,
    optionalAuthenticate,
 } from "../middleware/auth.middleware.js";
import { requireAdmin } from "../middleware/admin.middleware.js";

const router = Router();

router.get("/", optionalAuthenticate, getFeedback);

router.post("/", authenticate, submitFeedback);

router.post("/:id/vote", authenticate, voteFeedback);

router.put("/:id", authenticate, requireAdmin, editFeedback);
router.delete("/:id", authenticate, requireAdmin, removeFeedback);

router.get("/:id/comments", getComments);
router.post("/:id/comments", authenticate, addComment);
router.delete("/comments/:commentId", authenticate, removeComment);

export default router;