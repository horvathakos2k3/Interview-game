import { apiPost } from "./api.js";

export const requestExplanation = (payload) => apiPost("/ai/explain", payload);

export const sendChat = (history) => apiPost("/ai/chat", { history });