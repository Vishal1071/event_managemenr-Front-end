import axios from "axios";

// Change ONLY this URL when switching between local and deployed backend
export const BASE_URL = "https://event-managemenr-back-end.onrender.com";

// Centralized Axios instance — automatically attaches JWT token if present
const api = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("accessToken");
  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
