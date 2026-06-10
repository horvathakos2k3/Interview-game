import { apiPost } from "./api.js";

// Ask the backend for an AI explanation of a quiz question
export const requestExplanation = (payload) => apiPost("/ai/explain", payload);