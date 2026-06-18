import { apiGet, apiPost, apiPut, apiDelete } from "./api.js";

export const fetchFeedback = () => apiGet("/feedback");

export const submitFeedback = (payload) => apiPost("/feedback", payload);

export const updateFeedback = (id, payload) =>
  apiPut(`/feedback/${id}`, payload);

export const deleteFeedback = (id) => apiDelete(`/feedback/${id}`);

export const voteFeedback = (id) => apiPost(`/feedback/${id}/vote`, {});

export const fetchComments = (feedbackId) =>
  apiGet(`/feedback/${feedbackId}/comments`);

export const addComment = (feedbackId, message) =>
  apiPost(`/feedback/${feedbackId}/comments`, { message });

export const deleteComment = (commentId) =>
  apiDelete(`/feedback/comments/${commentId}`);