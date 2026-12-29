import { apiClient } from "@/lib/api";

/**
 * Integration-ready Axios service layer for LIVfit Care.
 * Phase 3 operates on local mock state; Phase 4 will wire these endpoints
 * directly to the Phase 1 Express + Prisma backend.
 */
export const careService = {
  endpoints: {
    health: "/health",
    auth: {
      login: "/auth/login",
      register: "/auth/register",
      refresh: "/auth/refresh",
      logout: "/auth/logout",
      me: "/auth/me",
    },
    users: "/users",
    foods: "/foods",
    videos: "/videos",
    messages: "/messages",
    helpRequests: "/help-requests",
    settings: "/settings",
  },

  async checkServerHealth() {
    const response = await apiClient.get(this.endpoints.health);
    return response.data;
  },
};
