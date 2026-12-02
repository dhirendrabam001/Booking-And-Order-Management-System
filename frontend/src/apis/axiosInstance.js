import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:1000";

/**
 * Shared axios instance used by every API call in the app.
 *
 * - On localhost:  relies on httpOnly cookies (withCredentials: true).
 * - In production: attaches the JWT from localStorage as an Authorization
 *   header so it works cross-domain (Vercel → Render) without SameSite issues.
 */
const axiosInstance = axios.create({
  baseURL: BASE_URL,
  withCredentials: true, // still send cookies when same-domain / localhost
});

// Attach token from localStorage before every request
axiosInstance.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers["Authorization"] = `Bearer ${token}`;
  }
  return config;
});

export default axiosInstance;
