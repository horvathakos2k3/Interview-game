import {
  createFeedback,
  listFeedback,
  updateFeedback,
  deleteFeedback,
} from "../repositories/feedback.repo.js";
import { successResponse, errorResponse } from "../utils/response.js";

const VALID_TYPES = ["bug", "idea", "other"];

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

// GET /feedback — public list for the home page
export const getFeedback = async (req, res) => {
  try {
    const items = await listFeedback();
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