import { apiClient } from "@/lib/api";

/**
 * Centralized API service layer for LIVfit Care communicating with the
 * Express + Prisma + NeonDB backend.
 */
export const careService = {
  // --- Auth ---
  async login({ email, password }) {
    const res = await apiClient.post("/auth/login", { email, password });
    return res.data.data;
  },

  async registerStaff({ fullName, email, inviteCode, password }) {
    const res = await apiClient.post("/auth/register-staff", {
      fullName,
      email,
      inviteCode,
      password,
    });
    return res.data.data;
  },

  async refreshSession() {
    const res = await apiClient.post("/auth/refresh", {});
    return res.data.data;
  },

  async logout() {
    await apiClient.post("/auth/logout", {});
  },

  async changePassword({ currentPassword, newPassword }) {
    const res = await apiClient.patch("/auth/password", {
      currentPassword,
      newPassword,
    });
    return res.data;
  },

  // --- Overview ---
  async getOverview() {
    const res = await apiClient.get("/overview");
    return res.data.data;
  },

  // --- Users & Staff ---
  async listUsers({ page = 1, limit = 100, role, search } = {}) {
    const params = { page, limit };
    if (role && role !== "All") {
      params.role = role === "Donors" ? "DONOR" : role === "Recipients" ? "RECIPIENT" : role;
    }
    if (search) params.search = search;
    const res = await apiClient.get("/users", { params });
    return res.data.data;
  },

  async getUserById(userId) {
    const res = await apiClient.get(`/users/${userId}`);
    return res.data.data.user;
  },

  async updateOwnProfile(payload) {
    const res = await apiClient.patch("/users/me", payload);
    return res.data.data.user;
  },

  async createStaff(payload) {
    const res = await apiClient.post("/users/staff", payload);
    return res.data.data.user;
  },

  async deactivateStaff(userId) {
    const res = await apiClient.delete(`/users/staff/${userId}`);
    return res.data.data;
  },

  async correctUserRole(userId, { role, reason } = {}) {
    const payload = { role };
    if (reason && reason.trim()) {
      payload.reason = reason.trim();
    }
    const res = await apiClient.patch(`/users/${userId}/role`, payload);
    return res.data.data;
  },

  // --- Diet & Workouts ---
  async getDietSummary({ userId, period = "daily", date }) {
    const params = { period };
    if (userId) params.userId = userId;
    if (date) params.date = date;
    const res = await apiClient.get("/diet/summary", { params });
    return res.data.data;
  },

  async getWorkoutSummary({ userId, period = "daily", date }) {
    const params = { period };
    if (userId) params.userId = userId;
    if (date) params.date = date;
    const res = await apiClient.get("/workouts/summary", { params });
    return res.data.data;
  },

  // --- Food Library CRUD ---
  async listFoods({ search } = {}) {
    const params = {};
    if (search) params.search = search;
    const res = await apiClient.get("/foods", { params });
    return res.data.data.items;
  },

  async createFood(payload) {
    const res = await apiClient.post("/foods", {
      name: payload.name,
      servingUnit: payload.unit,
      calories: payload.kcal,
      proteinGrams: payload.protein,
      carbsGrams: payload.carbs,
      fatGrams: payload.fat,
      saltGrams: payload.salt,
      fluidMl: payload.fluid,
    });
    return res.data.data.item;
  },

  async updateFood(foodId, payload) {
    const res = await apiClient.patch(`/foods/${foodId}`, {
      name: payload.name,
      servingUnit: payload.unit,
      calories: payload.kcal,
      proteinGrams: payload.protein,
      carbsGrams: payload.carbs,
      fatGrams: payload.fat,
      saltGrams: payload.salt,
      fluidMl: payload.fluid,
    });
    return res.data.data.item;
  },

  async deleteFood(foodId) {
    const res = await apiClient.delete(`/foods/${foodId}`);
    return res.data.data;
  },

  // --- Workout Videos CRUD ---
  async listVideos({ search, category } = {}) {
    const params = {};
    if (search) params.search = search;
    if (category && category !== "All") params.category = category;
    const res = await apiClient.get("/videos", { params });
    return res.data.data.items;
  },

  async createVideo(payload) {
    const [mm, ss] = String(payload.duration || "10:00").split(":").map(Number);
    const durationSeconds = Math.max(60, (mm || 0) * 60 + (ss || 0));
    const res = await apiClient.post("/videos", {
      title: payload.title,
      category: payload.category,
      difficultyLevel: payload.intensity,
      durationSeconds,
      suitableFromWeek: Number(payload.fromWeek) || 0,
      videoUrl: payload.videoUrl,
      isPublished: true,
    });
    return res.data.data.item;
  },

  async updateVideo(videoId, payload) {
    const [mm, ss] = String(payload.duration || "10:00").split(":").map(Number);
    const durationSeconds = Math.max(60, (mm || 0) * 60 + (ss || 0));
    const res = await apiClient.patch(`/videos/${videoId}`, {
      title: payload.title,
      category: payload.category,
      difficultyLevel: payload.intensity,
      durationSeconds,
      suitableFromWeek: Number(payload.fromWeek) || 0,
      videoUrl: payload.videoUrl,
    });
    return res.data.data.item;
  },

  async deleteVideo(videoId) {
    const res = await apiClient.delete(`/videos/${videoId}`);
    return res.data.data;
  },

  // --- Help Requests & Messages ---
  async listHelpRequests({ status } = {}) {
    const params = {};
    if (status) params.status = status;
    const res = await apiClient.get("/help-requests", { params });
    return res.data.data.items;
  },

  async sendHelpReply(requestId, body) {
    const res = await apiClient.post(`/help-requests/${requestId}/messages`, {
      body,
    });
    return res.data.data.item;
  },

  async updateHelpStatus(requestId, status) {
    const res = await apiClient.patch(`/help-requests/${requestId}/status`, {
      status,
    });
    return res.data.data.item;
  },

  async markHelpRead(requestId) {
    const res = await apiClient.patch(`/help-requests/${requestId}/read`, {});
    return res.data.data.item;
  },

  // --- Settings ---
  async getSettings() {
    const res = await apiClient.get("/settings");
    return res.data.data;
  },

  async updateMySettings(payload) {
    const res = await apiClient.patch("/settings/me", payload);
    return res.data.data.mySettings;
  },

  async updateDailyTargets(payload) {
    const res = await apiClient.patch("/settings/targets", payload);
    return res.data.data.dailyTargets;
  },

  async checkServerHealth() {
    const res = await apiClient.get("/health");
    return res.data;
  },
};
