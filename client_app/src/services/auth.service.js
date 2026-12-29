import { apiClient } from "./api";

/**
 * Phase 2 runs independently with local state/mock data.
 * These service helpers preserve the exact Phase 1 backend endpoints
 * so Phase 4 full-stack integration requires minimal screen changes.
 */
export const authService = {
  endpoints: {
    register: "/auth/register",
    login: "/auth/login",
    refresh: "/auth/refresh",
    logout: "/auth/logout",
    me: "/auth/me",
  },

  async checkServerHealth() {
    const response = await apiClient.get("/health");
    return response.data;
  },
};
