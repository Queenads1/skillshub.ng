export const API_BASE_URL = "https://skillshub-ng.onrender.com/api" || "http://localhost:5174";

export function getAuthHeaders() {
  const token = localStorage.getItem("skillshub_token");
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
}