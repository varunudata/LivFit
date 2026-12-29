import { apiClient } from "./api";

export const authService = {
  async login({ email, password }) {
    const res = await apiClient.post("/auth/login", { email, password });
    return res.data.data;
  },

  async register({ email, password, firstName, lastName, role = "RECIPIENT", phone }) {
    const res = await apiClient.post("/auth/register", {
      email,
      password,
      firstName,
      lastName,
      role,
      ...(phone ? { phone } : {}),
    });
    return res.data.data;
  },

  async refresh(refreshToken) {
    const res = await apiClient.post("/auth/refresh", { refreshToken });
    return res.data.data;
  },

  async logout(refreshToken) {
    await apiClient.post("/auth/logout", refreshToken ? { refreshToken } : {});
  },

  async getMe() {
    const res = await apiClient.get("/auth/me");
    return res.data.data.user;
  },

  async checkServerHealth() {
    const res = await apiClient.get("/health");
    return res.data;
  },
};
