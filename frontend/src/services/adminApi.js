import { apiGet } from "./api.js";

export async function fetchQuestionsByCategory(categoryName, limit = 50) {
  return apiGet(
    `/categories/${encodeURIComponent(categoryName)}/questions?limit=${limit}&random=false`
  );
}

export async function deleteQuestionById(questionId) {
  return fetch(`http://localhost:5000/api/admin/questions/${questionId}`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  }).then(async (res) => {
    const data = await res.json();

    if (!res.ok || data?.success === false) {
      throw new Error(data?.message || "Delete failed");
    }

    return data;
  });
}

export async function updateQuestionById(questionId, body) {
  return fetch(`http://localhost:5000/api/admin/questions/${questionId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
    body: JSON.stringify(body),
  }).then(async (res) => {
    const data = await res.json();

    if (!res.ok || data?.success === false) {
      throw new Error(data?.message || "Update failed");
    }

    return data;
  });
}

export async function createQuestion(body) {
  return fetch("http://localhost:5000/api/admin/questions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
    body: JSON.stringify(body),
  }).then(async (res) => {
    const data = await res.json();

    if (!res.ok || data?.success === false) {
      throw new Error(data?.message || "Create failed");
    }

    return data;
  });
}