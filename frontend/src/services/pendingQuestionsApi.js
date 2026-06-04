import { apiPost } from "./api";

/**
 * Új kérdés javaslat beküldése.
 *
 * @param {Object} payload
 * @param {string} payload.categoryId
 * @param {string} payload.questionText
 * @param {number} payload.difficultyLevel
 * @param {string} payload.explanation
 * @param {Array} payload.answers - [{ optionText, isCorrect, optionOrder }, ...]
 * @returns {Promise<{ success: true, message: string, data: { id, submittedAt } }>}
 */
export const suggestQuestion = (payload) =>
  apiPost("/pending-questions", payload);