import { apiGet, apiPost, apiPut, apiDelete } from "./api.js";

export async function fetchQuestionsByCategory(categoryName, limit = 50) {
  return apiGet(
    `/categories/${encodeURIComponent(categoryName)}/questions?limit=${limit}&random=false`
  );
}

export async function deleteQuestionById(questionId) {
  return apiDelete(`/admin/questions/${questionId}`);
}

export async function updateQuestionById(questionId, body) {
  return apiPut(`/admin/questions/${questionId}`, body);
}

export async function createQuestion(body) {
  return apiPost("/admin/questions", body);
}

export async function createCategory(body) {
  return apiPost("/admin/categories", body);
}

export async function deleteCategory(categoryId) {
  return apiDelete(`/admin/categories/${categoryId}`);
}

export async function updateCategoryById(categoryId, body) {
  return apiPut(`/admin/categories/${categoryId}`, body);
}