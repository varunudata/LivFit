import axios from "axios";
import { env } from "./env";

let accessTokenMemory = null;
let refreshPromise = null;
let onUnauthorizedCallback = null;

export function setApiAuthToken(token) {
  accessTokenMemory = token || null;
}

export function getApiAuthToken() {
  return accessTokenMemory;
}

export function registerUnauthorizedHandler(handler) {
  onUnauthorizedCallback = handler;
}

export const apiClient = axios.create({
  baseURL: env.NEXT_PUBLIC_API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
  timeout: 15000,
});

apiClient.interceptors.request.use((config) => {
  if (accessTokenMemory) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${accessTokenMemory}`;
  }
  return config;
});

const AUTH_SKIP_REFRESH_PATHS = [
  "/auth/login",
  "/auth/register",
  "/auth/register-staff",
  "/auth/refresh",
  "/auth/logout",
];

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error?.config;
    const status = error?.response?.status;
    const reqUrl = String(originalRequest?.url || "");

    const shouldSkip =
      !originalRequest ||
      originalRequest._retry ||
      AUTH_SKIP_REFRESH_PATHS.some((path) => reqUrl.includes(path));

    if (status === 401 && !shouldSkip) {
      originalRequest._retry = true;

      try {
        if (!refreshPromise) {
          refreshPromise = axios
            .post(
              `${env.NEXT_PUBLIC_API_BASE_URL}/auth/refresh`,
              {},
              { withCredentials: true, timeout: 15000 },
            )
            .then((res) => {
              const nextToken = res.data?.data?.accessToken || null;
              setApiAuthToken(nextToken);
              return nextToken;
            })
            .finally(() => {
              refreshPromise = null;
            });
        }

        const newToken = await refreshPromise;
        if (newToken) {
          originalRequest.headers = originalRequest.headers || {};
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          return apiClient(originalRequest);
        }
      } catch {
        setApiAuthToken(null);
        if (typeof onUnauthorizedCallback === "function") {
          onUnauthorizedCallback();
        }
      }
    }

    return Promise.reject(error);
  },
);

export function extractApiErrorMessage(err, fallback = "Something went wrong. Please try again.") {
  if (err?.response?.data?.message) {
    return err.response.data.message;
  }
  if (err?.message === "Network Error") {
    return "Cannot reach the LivFit server. Make sure the backend is running on port 4000.";
  }
  return err?.message || fallback;
}
