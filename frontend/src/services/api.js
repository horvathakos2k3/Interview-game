export const API_BASE_URL =
  process.env.REACT_APP_API_URL || "http://localhost:5000/api";

export async function apiGet(path) {
  const res = await fetch(`${API_BASE_URL}${path}`);
  const data = await res.json();
  if (!res.ok || data?.success === false) {
    throw new Error(data?.message || `GET ${path} failed`);
  }
  return data;
}

export async function apiPost(path, body) {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok || data?.success === false) {
    throw new Error(data?.message || `POST ${path} failed`);
  }
  return data;
}