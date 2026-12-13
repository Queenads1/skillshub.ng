export const API_BASE_URL = import.meta.env.vite_api_url || import.meta.env.vite_api_url || "http://localhost:5001/api";

export function getAuthHeaders() {
  const token = localStorage.getItem("skillshub_token");
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
}