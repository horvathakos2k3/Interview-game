import { apiGet, apiPost } from "./api";

export const fetchCategories = () => apiGet("/categories");
export const fetchQuestions = (categoryName, limit = 10) =>
  apiGet(`/categories/${categoryName}/questions?limit=${limit}&random=true`);

export const submitQuiz = (payload) => apiPost("/quiz/submit", payload);

export const fetchLeaderboard = (categoryName, limit = 10) =>
  apiGet(`/categories/${categoryName}/leaderboard?limit=${limit}`);