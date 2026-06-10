import { apiPost } from "./api.js";

// Ask the backend for an AI explanation of a quiz question
export const requestExplanation = (payload) => apiPost("/ai/explain", payload);

// Send the full conversation history, get the assistant's reply
export const sendChat = (history) => apiPost("/ai/chat", { history });