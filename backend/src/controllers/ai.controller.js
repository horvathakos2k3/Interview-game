import { explainQuestion } from "../services/aiService.js";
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