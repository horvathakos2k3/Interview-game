import { apiGet, apiPost, apiPut, apiDelete } from "./api.js";

// Public — list all feedback for the home page
export const fetchFeedback = () => apiGet("/feedback");

// Logged-in user submits feedback
export const submitFeedback = (payload) => apiPost("/feedback", payload);

// Admin: edit a feedback
export const updateFeedback = (id, payload) =>
  apiPut(`/feedback/${id}`, payload);

// Admin: delete a feedback
export const deleteFeedback = (id) => apiDelete(`/feedback/${id}`);

// Toggle the current user's vote on a feedback
export const voteFeedback = (id) => apiPost(`/feedback/${id}/vote`, {});

// Comments
export const fetchComments = (feedbackId) =>
  apiGet(`/feedback/${feedbackId}/comments`);

export const addComment = (feedbackId, message) =>
  apiPost(`/feedback/${feedbackId}/comments`, { message });

export const deleteComment = (commentId) =>
  apiDelete(`/feedback/comments/${commentId}`);