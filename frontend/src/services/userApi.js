import { apiGet } from "./api";

export const fetchMyStats = () => apiGet("/users/me/stats");
export const fetchMyHistory = () => apiGet("/users/me/history");