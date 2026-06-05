import { apiGet, apiPost } from "./api";

export const suggestQuestion = (payload) =>
  apiPost("/pending-questions", payload);


export const fetchMyPendingQuestions = () =>
  apiGet("/pending-questions/my");


export const withdrawMyPendingQuestion = (id) =>
  fetch(`${apiBase()}/pending-questions/${id}/mine`, {
    method: "DELETE",
    headers: authHeaders(),
  }).then(handleResponse);


export const fetchPendingQuestions = () => apiGet("/pending-questions");


export const fetchPendingQuestionById = (id) =>
  apiGet(`/pending-questions/${id}`);


export const updatePendingQuestion = (id, payload) =>
  fetch(`${apiBase()}/pending-questions/${id}`, {
    method: "PUT",
    headers: authHeaders(),
    body: JSON.stringify(payload),
  }).then(handleResponse);


export const approvePendingQuestion = (id) =>
  apiPost(`/pending-questions/${id}/approve`, {});


export const rejectPendingQuestion = (id, reason) =>
  apiPost(`/pending-questions/${id}/reject`, { reason });

function apiBase() {
  return process.env.REACT_APP_API_URL || "http://localhost:5000/api";
}

function authHeaders() {
  const token = localStorage.getItem("token");
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function handleResponse(res) {
  const data = await res.json();
  if (!res.ok || data?.success === false) {
    throw new Error(data?.message || "Request failed");
  }
  return data;
}