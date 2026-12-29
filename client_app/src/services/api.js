import axios from "axios";
import { env } from "../config/env";
import {
  clearStoredRefreshToken,
  getStoredRefreshToken,
  setStoredRefreshToken,
} from "../utils/tokenStorage";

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
  baseURL: env.EXPO_PUBLIC_API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
    "x-client-platform": "mobile",
  },
  timeout: 15000,
});

apiClient.interceptors.request.use((config) => {
  config.headers = config.headers || {};
  config.headers["x-client-platform"] = "mobile";
  if (accessTokenMemory) {
    config.headers.Authorization = `Bearer ${accessTokenMemory}`;
  }
  return config;
});

const AUTH_SKIP_REFRESH_PATHS = [
  "/auth/login",
  "/auth/register",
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
          refreshPromise = (async () => {
            const refreshToken = await getStoredRefreshToken();
            if (!refreshToken) {
              throw new Error("No refresh token stored");
            }
            const res = await axios.post(
              `${env.EXPO_PUBLIC_API_BASE_URL}/auth/refresh`,
              { refreshToken },
              {
                headers: {
                  "Content-Type": "application/json",
                  "x-client-platform": "mobile",
                },
                timeout: 15000,
              },
            );
            const data = res.data?.data;
            if (data?.refreshToken) {
              await setStoredRefreshToken(data.refreshToken);
            }
            setApiAuthToken(data?.accessToken || null);
            return data?.accessToken || null;
          })().finally(() => {
            refreshPromise = null;
          });
        }

        const nextToken = await refreshPromise;
        if (nextToken) {
          originalRequest.headers = originalRequest.headers || {};
          originalRequest.headers.Authorization = `Bearer ${nextToken}`;
          return apiClient(originalRequest);
        }
      } catch {
        setApiAuthToken(null);
        await clearStoredRefreshToken();
        if (typeof onUnauthorizedCallback === "function") {
          onUnauthorizedCallback();
        }
      }
    }

    return Promise.reject(error);
  },
);

export function extractApiErrorMessage(err, fallback = "Unable to connect to the server.") {
  if (err?.response?.data?.message) {
    return err.response.data.message;
  }
  if (err?.message === "Network Error") {
    return "Cannot reach the LivFit server. Check your EXPO_PUBLIC_API_BASE_URL and ensure the backend is running.";
  }
  return err?.message || fallback;
}
