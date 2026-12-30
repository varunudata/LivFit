import { apiClient } from "./api";

export const careApiService = {
  async updateProfile(payload) {
    const res = await apiClient.patch("/users/me", payload);
    return res.data.data.user;
  },

  async getFoods() {
    const res = await apiClient.get("/foods");
    return res.data.data.items;
  },

  async getDietLogs({ from, to } = {}) {
    const params = {};
    if (from) params.from = from;
    if (to) params.to = to;
    const res = await apiClient.get("/diet/logs", { params });
    return res.data.data.items;
  },

  async saveDietDay(dateKey, meals) {
    const res = await apiClient.put(`/diet/logs/${dateKey}`, { meals });
    return res.data.data;
  },

  async getVideos() {
    const res = await apiClient.get("/videos", {
      params: { publishedOnly: "true" },
    });
    return res.data.data.items;
  },

  async getWorkoutSessions() {
    const res = await apiClient.get("/workouts/sessions");
    return res.data.data.items;
  },

  async createWorkoutSession(payload) {
    const res = await apiClient.post("/workouts/sessions", payload);
    return res.data.data.item;
  },

  async getProgressEntries() {
    const res = await apiClient.get("/progress");
    return res.data.data.items;
  },

  async createProgressEntry(payload) {
    const res = await apiClient.post("/progress", payload);
    return res.data.data.item;
  },

  async deleteProgressEntry(entryId) {
    const res = await apiClient.delete(`/progress/${entryId}`);
    return res.data.data;
  },

  async getSettings() {
    const res = await apiClient.get("/settings");
    return res.data.data;
  },

  async updateMySettings(payload) {
    const res = await apiClient.patch("/settings/me", payload);
    return res.data.data.mySettings;
  },

  async getHelpRequests({ status } = {}) {
    const params = status ? { status } : {};
    const res = await apiClient.get("/help-requests", { params });
    return res.data.data.items;
  },

  async createHelpRequest({ subject, body, priority = "MEDIUM" }) {
    const res = await apiClient.post("/help-requests", {
      subject,
      body,
      priority,
    });
    return res.data.data.item;
  },

  async replyToHelpRequest(requestId, body) {
    const res = await apiClient.post(`/help-requests/${requestId}/messages`, {
      body,
    });
    return res.data.data.item;
  },
};
