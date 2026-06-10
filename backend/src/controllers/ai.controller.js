import { explainQuestion, chat } from "../services/aiService.js";
import { successResponse, errorResponse } from "../utils/response.js";

// POST /ai/explain — ask the AI to explain a quiz question
export const explain = async (req, res) => {
  try {
    const { questionText, options, correctAnswer, userAnswer } = req.body;

    // Validation
    if (!questionText || !questionText.trim()) {
      return errorResponse(res, "questionText is required", 400);
    }
    if (!Array.isArray(options) || options.length < 2) {
      return errorResponse(res, "options must be an array of at least 2 items", 400);
    }
    if (!correctAnswer) {
      return errorResponse(res, "correctAnswer is required", 400);
    }

    const explanation = await explainQuestion({
      questionText,
      options,
      correctAnswer,
      userAnswer: userAnswer || "(no answer given)",
    });

    return successResponse(res, { explanation }, "Explanation generated");
  } catch (err) {
    if (err.code === "AI_NOT_CONFIGURED") {
      return errorResponse(
        res,
        "The AI feature is not available right now.",
        503
      );
    }

    console.error("AI explain failed:", err);
    return errorResponse(res, "Failed to generate explanation");
  }
};

const VALID_ROLES = ["user", "model"];
const MAX_HISTORY = 50; // safety cap on conversation length

// POST /ai/chat — multi-turn chat with the AI tutor
export const chatMessage = async (req, res) => {
  try {
    const { history } = req.body;

    // Validation
    if (!Array.isArray(history) || history.length === 0) {
      return errorResponse(res, "history must be a non-empty array", 400);
    }
    if (history.length > MAX_HISTORY) {
      return errorResponse(
        res,
        `Conversation is too long (max ${MAX_HISTORY} messages)`,
        400
      );
    }
    const isValid = history.every(
      (m) =>
        m &&
        VALID_ROLES.includes(m.role) &&
        typeof m.text === "string" &&
        m.text.trim().length > 0
    );
    if (!isValid) {
      return errorResponse(
        res,
        "Each message needs a valid role ('user' or 'model') and non-empty text",
        400
      );
    }

    const reply = await chat(history);
    return successResponse(res, { reply }, "Reply generated");
  } catch (err) {
    if (err.code === "AI_NOT_CONFIGURED") {
      return errorResponse(res, "The AI feature is not available right now.", 503);
    }
    console.error("AI chat failed:", err);
    return errorResponse(res, "Failed to generate reply");
  }
};