import { apiGet, apiPost } from "./api";

export const fetchCategories = () => apiGet("/categories");

export const startAttempt = (categoryName, count = 10) =>
  apiPost("/quiz/start", { categoryName, count });

export const answerQuestion = (attemptId, questionId, answerId) =>
  apiPost("/quiz/answer", { attemptId, questionId, answerId });

export const finalizeQuiz = (attemptId, timeSpent) =>
  apiPost("/quiz/submit", { attemptId, timeSpent });