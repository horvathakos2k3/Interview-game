import {
  createFeedback,
  listFeedback,
  updateFeedback,
  deleteFeedback,
  toggleVote,
  listComments,
  createComment,
  getCommentById,
  deleteComment,
  countRecentFeedbackByUser,
  countRecentCommentsByUser,
} from "../repositories/feedback.repo.js";
import { successResponse, errorResponse } from "../utils/response.js";

const VALID_TYPES = ["bug", "idea", "other"];

// Spam limits — submissions allowed per user within the time window
const FEEDBACK_LIMIT = 5;
const FEEDBACK_WINDOW_HOURS = 24;
const COMMENT_LIMIT = 10;
const COMMENT_WINDOW_HOURS = 1;

// Shared validation for the editable fields (used by create + update)
const validateFeedbackInput = ({ type, rating, message }) => {
  if (!VALID_TYPES.includes(type)) {
    return "Type must be one of: bug, idea, other";
  }

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return "Rating must be an integer between 1 and 5";
  }

  if (!message || !message.trim()) {
    return "Message cannot be empty";
  }

  return null; // no error
};

// POST /feedback — logged-in user submits feedback
export const submitFeedback = async (req, res) => {
  try {
    const { type, rating, message } = req.body;

    const validationError = validateFeedbackInput({ type, rating, message });
    if (validationError) {
      return errorResponse(res, validationError, 400);
    }

    // Spam guard: limit feedback per user within the time window
    const recentCount = await countRecentFeedbackByUser(
      req.user.id,
      FEEDBACK_WINDOW_HOURS
    );
    if (recentCount >= FEEDBACK_LIMIT) {
      return errorResponse(
        res,
        `You can submit at most ${FEEDBACK_LIMIT} feedback entries per ${FEEDBACK_WINDOW_HOURS} hours. Please try again later.`,
        429
      );
    }

    const created = await createFeedback({
      userId: req.user.id,
      type,
      rating,
      message: message.trim(),
    });

    return successResponse(res, created, "Feedback submitted");
  } catch (err) {
    console.error("Failed to submit feedback:", err);
    return errorResponse(res, "Failed to submit feedback");
  }
};

// GET /feedback — public list; if logged in, marks which ones the user voted for
export const getFeedback = async (req, res) => {
  try {
    const items = await listFeedback(req.user?.id || null);
    return successResponse(res, items);
  } catch (err) {
    console.error("Failed to load feedback:", err);
    return errorResponse(res, "Failed to load feedback");
  }
};

// PUT /feedback/:id — admin edits a feedback
export const editFeedback = async (req, res) => {
  try {
    const { id } = req.params;
    const { type, rating, message } = req.body;

    const validationError = validateFeedbackInput({ type, rating, message });
    if (validationError) {
      return errorResponse(res, validationError, 400);
    }

    const updated = await updateFeedback(id, {
      type,
      rating,
      message: message.trim(),
    });

    if (!updated) {
      return errorResponse(res, "Feedback not found", 404);
    }

    return successResponse(res, updated, "Feedback updated");
  } catch (err) {
    console.error("Failed to update feedback:", err);
    return errorResponse(res, "Failed to update feedback");
  }
};

// DELETE /feedback/:id — admin deletes a feedback
export const removeFeedback = async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await deleteFeedback(id);

    if (!deleted) {
      return errorResponse(res, "Feedback not found", 404);
    }

    return successResponse(res, { id }, "Feedback deleted");
  } catch (err) {
    console.error("Failed to delete feedback:", err);
    return errorResponse(res, "Failed to delete feedback");
  }
};

// POST /feedback/:id/vote — toggle the current user's vote on a feedback
export const voteFeedback = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await toggleVote(id, req.user.id);
    return successResponse(
      res,
      result,
      result.voted ? "Vote added" : "Vote removed"
    );
  } catch (err) {
    console.error("Failed to toggle vote:", err);
    return errorResponse(res, "Failed to register vote");
  }
};

// GET /feedback/:id/comments — public list of comments for a feedback
export const getComments = async (req, res) => {
  try {
    const { id } = req.params;
    const comments = await listComments(id);
    return successResponse(res, comments);
  } catch (err) {
    console.error("Failed to load comments:", err);
    return errorResponse(res, "Failed to load comments");
  }
};

// POST /feedback/:id/comments — logged-in user adds a comment
export const addComment = async (req, res) => {
  try {
    const { id } = req.params;
    const { message } = req.body;

    if (!message || !message.trim()) {
      return errorResponse(res, "Comment cannot be empty", 400);
    }

    // Spam guard: limit comments per user within the time window
    const recentCount = await countRecentCommentsByUser(
      req.user.id,
      COMMENT_WINDOW_HOURS
    );
    if (recentCount >= COMMENT_LIMIT) {
      return errorResponse(
        res,
        `You can post at most ${COMMENT_LIMIT} comments per ${COMMENT_WINDOW_HOURS} hour(s). Please slow down.`,
        429
      );
    }

    const comment = await createComment({
      feedbackId: id,
      userId: req.user.id,
      message: message.trim(),
    });

    return successResponse(res, comment, "Comment added");
  } catch (err) {
    console.error("Failed to add comment:", err);
    return errorResponse(res, "Failed to add comment");
  }
};

// DELETE /feedback/comments/:commentId — author deletes own, admin deletes any
export const removeComment = async (req, res) => {
  try {
    const { commentId } = req.params;

    const comment = await getCommentById(commentId);
    if (!comment) {
      return errorResponse(res, "Comment not found", 404);
    }

    const isOwner = comment.user_id === req.user.id;
    const isAdmin = req.user.role === "admin";

    if (!isOwner && !isAdmin) {
      return errorResponse(res, "You can only delete your own comment", 403);
    }

    await deleteComment(commentId);
    return successResponse(res, { id: commentId }, "Comment deleted");
  } catch (err) {
    console.error("Failed to delete comment:", err);
    return errorResponse(res, "Failed to delete comment");
  }
};