import { apiGet, apiPost, apiPut, apiDelete } from "./api.js";

export const suggestQuestion = (payload) =>
  apiPost("/pending-questions", payload);

export const fetchMyPendingQuestions = () => apiGet("/pending-questions/my");

export const withdrawMyPendingQuestion = (id) =>
  apiDelete(`/pending-questions/${id}/mine`);

export const fetchPendingQuestions = () => apiGet("/pending-questions");

export const fetchPendingQuestionById = (id) =>
  apiGet(`/pending-questions/${id}`);

export const updatePendingQuestion = (id, payload) =>
  apiPut(`/pending-questions/${id}`, payload);

export const approvePendingQuestion = (id) =>
  apiPost(`/pending-questions/${id}/approve`, {});

export const rejectPendingQuestion = (id, reason) =>
  apiPost(`/pending-questions/${id}/reject`, { reason });