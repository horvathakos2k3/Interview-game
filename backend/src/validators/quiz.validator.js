export const validateQuizSubmission = (data) => {
  const errors = [];

  if (!data.categoryName || typeof data.categoryName !== "string" || data.categoryName.trim().length === 0) {
    errors.push("categoryName is required and must be a non-empty string");
  }

  if (
    data.playerName !== undefined &&
    (typeof data.playerName !== "string" || data.playerName.trim().length > 100)
  ) {
    errors.push("playerName must be a string with max length of 100 characters");
  }

  if (
    typeof data.totalQuestions !== "number" ||
    !Number.isInteger(data.totalQuestions) ||
    data.totalQuestions <= 0
  ) {
    errors.push("totalQuestions must be a positive integer");
  }

  if (
    typeof data.timeSpent !== "number" ||
    !Number.isInteger(data.timeSpent) ||
    data.timeSpent < 0
  ) {
    errors.push("timeSpent must be a non-negative integer");
  }

  if (
    !data.sessionData ||
    typeof data.sessionData !== "object" ||
    Array.isArray(data.sessionData) ||
    Object.keys(data.sessionData).length === 0
  ) {
    errors.push("sessionData must be a non-empty object");
  }

  return errors;
};