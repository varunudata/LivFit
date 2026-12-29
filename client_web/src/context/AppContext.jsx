"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  extractApiErrorMessage,
  registerUnauthorizedHandler,
  setApiAuthToken,
} from "@/lib/api";
import { careService } from "@/services/care.service";

const AppContext = createContext(undefined);

const DEFAULT_TARGETS = {
  calories: 2200,
  protein: 90,
  carbs: 280,
  fat: 70,
  salt: 5,
  fluid: 2000,
};

function mapBackendUserToUi(u) {
  const fullName =
    u.profile?.displayName ||
    `${u.profile?.firstName || ""} ${u.profile?.lastName || ""}`.trim() ||
    u.email;
  const roleLabel =
    u.role === "DONOR"
      ? "Donor"
      : u.role === "RECIPIENT"
        ? "Recipient"
        : u.role === "ADMIN"
          ? "Admin"
          : "Staff";

  return {
    id: u.id,
    email: u.email,
    name: fullName,
    fullName,
    role: u.role,
    type: roleLabel,
    status: u.status,
    weekSinceSurgery: u.profile?.surgeryWeek ?? 0,
    meldAtSetup: u.role === "RECIPIENT" ? (u.profile?.meldAtSetup ?? null) : null,
    dietLoggedPct: u.metrics?.dietLoggedPct ?? 0,
    workoutsDone: u.metrics?.workoutsDone ?? 0,
    workoutsGoal: u.metrics?.workoutsGoal ?? 5,
    daysLogged: u.metrics?.daysLogged ?? 0,
    profile: u.profile,
    settings: u.settings,
  };
}

function formatStaffDisplay(u) {
  if (!u) {
    return { fullName: "Staff Member", email: "", role: "STAFF" };
  }
  return {
    id: u.id,
    fullName:
      u.profile?.displayName ||
      `${u.profile?.firstName || ""} ${u.profile?.lastName || ""}`.trim() ||
      u.email,
    email: u.email,
    role: u.role === "ADMIN" ? "Admin" : "Doctor",
    rawRole: u.role,
    status: u.status === "ACTIVE" ? "Active" : "Inactive",
  };
}

export function AppProvider({ children }) {
  const [isHydrated, setIsHydrated] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [staffUser, setStaffUser] = useState(null);
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [dataError, setDataError] = useState("");

  const [overview, setOverview] = useState({
    totalUsers: 0,
    donors: 0,
    recipients: 0,
    openHelpRequests: 0,
    unreadMessages: 0,
    needsAttention: [],
  });
  const [users, setUsers] = useState([]);
  const [threads, setThreads] = useState([]);
  const [helpRequests, setHelpRequests] = useState([]);
  const [foods, setFoods] = useState([]);
  const [videos, setVideos] = useState([]);

  const [staffMembers, setStaffMembers] = useState([]);
  const [dailyTargets, setDailyTargets] = useState(DEFAULT_TARGETS);
  const [notificationPrefs, setNotificationPrefs] = useState({
    emailNewHelpRequest: true,
    emailNewMessage: true,
    inAppLowWorkoutAlert: true,
    inAppDietMissedAlert: false,
  });
  const [activityLog, setActivityLog] = useState([]);

  const clearSessionState = useCallback(() => {
    setApiAuthToken(null);
    setIsAuthenticated(false);
    setStaffUser(null);
    setUsers([]);
    setThreads([]);
    setHelpRequests([]);
    setFoods([]);
    setVideos([]);
    setStaffMembers([]);
    setActivityLog([]);
    setOverview({
      totalUsers: 0,
      donors: 0,
      recipients: 0,
      openHelpRequests: 0,
      unreadMessages: 0,
      needsAttention: [],
    });
  }, []);

  const refreshAll = useCallback(async () => {
    setIsLoadingData(true);
    setDataError("");
    try {
      const [
        overviewData,
        usersRes,
        foodsItems,
        videoItems,
        requestsItems,
        settingsData,
      ] = await Promise.all([
        careService.getOverview(),
        careService.listUsers({ page: 1, limit: 100 }),
        careService.listFoods(),
        careService.listVideos(),
        careService.listHelpRequests(),
        careService.getSettings(),
      ]);

      setOverview(overviewData);
      const patientItems = (usersRes.items || [])
        .filter((u) => u.role === "DONOR" || u.role === "RECIPIENT")
        .map(mapBackendUserToUi);
      setUsers(patientItems);
      setFoods(foodsItems || []);
      setVideos(videoItems || []);

      const mappedRequests = (requestsItems || []).map((r) => ({
        ...r,
        received: new Date(r.createdAt).toLocaleDateString("en-GB", {
          day: "numeric",
          month: "short",
        }),
        statusLower:
          r.status === "RESOLVED" || r.status === "CLOSED" ? "resolved" : "open",
        messages: (r.messages || []).map((m) => ({
          ...m,
          timestamp: new Date(m.createdAt).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        })),
      }));
      setHelpRequests(mappedRequests);
      setThreads(mappedRequests);

      if (settingsData?.dailyTargets) {
        setDailyTargets(settingsData.dailyTargets);
      }
      if (settingsData?.mySettings) {
        const prefs = settingsData.mySettings.preferences || {};
        setNotificationPrefs({
          emailNewHelpRequest: settingsData.mySettings.emailNotifications,
          emailNewMessage: prefs.emailNewMessage ?? true,
          inAppLowWorkoutAlert: prefs.inAppLowWorkoutAlert ?? true,
          inAppDietMissedAlert: prefs.inAppDietMissedAlert ?? false,
        });
      }
      if (Array.isArray(settingsData?.activityLog)) {
        setActivityLog(
          settingsData.activityLog.map((entry) => ({
            ...entry,
            when: entry.when
              ? new Date(entry.when).toLocaleString("en-GB", {
                  day: "numeric",
                  month: "short",
                  hour: "2-digit",
                  minute: "2-digit",
                })
              : "",
          })),
        );
      }
      if (Array.isArray(settingsData?.staffMembers)) {
        setStaffMembers(settingsData.staffMembers.map(formatStaffDisplay));
      }
    } catch (err) {
      setDataError(extractApiErrorMessage(err, "Failed to load dashboard data."));
    } finally {
      setIsLoadingData(false);
    }
  }, []);

  useEffect(() => {
    registerUnauthorizedHandler(() => {
      clearSessionState();
    });

    let active = true;
    (async () => {
      try {
        const data = await careService.refreshSession();
        if (!active) return;

        if (!["STAFF", "ADMIN"].includes(data?.user?.role)) {
          await careService.logout().catch(() => {});
          clearSessionState();
          return;
        }

        setApiAuthToken(data.accessToken);
        setStaffUser(formatStaffDisplay(data.user));
        setIsAuthenticated(true);
        await refreshAll();
      } catch {
        if (active) clearSessionState();
      } finally {
        if (active) setIsHydrated(true);
      }
    })();

    return () => {
      active = false;
    };
  }, [clearSessionState, refreshAll]);

  async function login({ email, password }) {
    const data = await careService.login({ email, password });
    if (!["STAFF", "ADMIN"].includes(data?.user?.role)) {
      await careService.logout().catch(() => {});
      throw new Error(
        "This dashboard is for authorized Staff and Admin accounts only. Donors and Recipients should use the LivFit mobile app.",
      );
    }

    setApiAuthToken(data.accessToken);
    setStaffUser(formatStaffDisplay(data.user));
    setIsAuthenticated(true);
    await refreshAll();
    return data.user;
  }

  async function registerStaff(input) {
    const data = await careService.registerStaff(input);
    setApiAuthToken(data.accessToken);
    setStaffUser(formatStaffDisplay(data.user));
    setIsAuthenticated(true);
    await refreshAll();
    return data.user;
  }

  async function logout() {
    try {
      await careService.logout();
    } catch {
      // Clear local session regardless
    } finally {
      clearSessionState();
    }
  }

  // --- Messages / Help Requests ---
  async function markThreadRead(requestId) {
    await careService.markHelpRead(requestId);
    setThreads((prev) =>
      prev.map((t) => (t.id === requestId ? { ...t, unread: false } : t)),
    );
    setHelpRequests((prev) =>
      prev.map((r) => (r.id === requestId ? { ...r, unread: false } : r)),
    );
  }

  async function sendMessage(requestId, text) {
    const updated = await careService.sendHelpReply(requestId, text.trim());
    const formatted = {
      ...updated,
      received: new Date(updated.createdAt).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
      }),
      statusLower:
        updated.status === "RESOLVED" || updated.status === "CLOSED"
          ? "resolved"
          : "open",
      messages: (updated.messages || []).map((m) => ({
        ...m,
        timestamp: new Date(m.createdAt).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      })),
    };
    setThreads((prev) => prev.map((t) => (t.id === requestId ? formatted : t)));
    setHelpRequests((prev) =>
      prev.map((r) => (r.id === requestId ? formatted : r)),
    );
    await refreshAll();
  }

  async function resolveHelpRequest(requestId) {
    await careService.updateHelpStatus(requestId, "RESOLVED");
    await refreshAll();
  }

  async function reopenHelpRequest(requestId) {
    await careService.updateHelpStatus(requestId, "OPEN");
    await refreshAll();
  }

  // --- Food Library CRUD ---
  async function addFood(foodData) {
    const created = await careService.createFood(foodData);
    setFoods((prev) => [...prev, created].sort((a, b) => a.name.localeCompare(b.name)));
    await refreshAll();
    return created;
  }

  async function updateFood(foodId, foodData) {
    const updated = await careService.updateFood(foodId, foodData);
    setFoods((prev) => prev.map((f) => (f.id === foodId ? updated : f)));
    await refreshAll();
    return updated;
  }

  async function deleteFood(foodId) {
    await careService.deleteFood(foodId);
    setFoods((prev) => prev.filter((f) => f.id !== foodId));
    await refreshAll();
  }

  // --- Workout Videos CRUD ---
  async function addVideo(videoData) {
    const created = await careService.createVideo(videoData);
    setVideos((prev) => [...prev, created]);
    await refreshAll();
    return created;
  }

  async function updateVideo(videoId, videoData) {
    const updated = await careService.updateVideo(videoId, videoData);
    setVideos((prev) => prev.map((v) => (v.id === videoId ? updated : v)));
    await refreshAll();
    return updated;
  }

  async function deleteVideo(videoId) {
    await careService.deleteVideo(videoId);
    setVideos((prev) => prev.filter((v) => v.id !== videoId));
    await refreshAll();
  }

  // --- Settings CRUD ---
  async function updateStaffProfile({ fullName, currentPassword, newPassword }) {
    const parts = fullName.trim().split(/\s+/);
    const firstName = parts[0] || fullName.trim();
    const lastName = parts.slice(1).join(" ") || "Staff";
    const updatedUser = await careService.updateOwnProfile({
      firstName,
      lastName,
      displayName: fullName.trim(),
    });
    setStaffUser(formatStaffDisplay(updatedUser));

    if (newPassword) {
      await careService.changePassword({
        currentPassword: currentPassword || "",
        newPassword,
      });
    }
    await refreshAll();
  }

  async function inviteStaffMember({ fullName, email, role, temporaryPassword }) {
    const apiRole = role === "Admin" ? "ADMIN" : "STAFF";
    const created = await careService.createStaff({
      fullName,
      email,
      role: apiRole,
      temporaryPassword,
    });
    await refreshAll();
    return formatStaffDisplay(created);
  }

  async function removeStaffMember(memberId) {
    await careService.deactivateStaff(memberId);
    await refreshAll();
  }

  async function updateDailyTargets(nextTargets) {
    const saved = await careService.updateDailyTargets(nextTargets);
    setDailyTargets(saved);
    await refreshAll();
  }

  async function updateNotificationPrefs(nextPrefs) {
    await careService.updateMySettings({
      emailNotifications: Boolean(nextPrefs.emailNewHelpRequest),
      preferences: {
        emailNewMessage: Boolean(nextPrefs.emailNewMessage),
        inAppLowWorkoutAlert: Boolean(nextPrefs.inAppLowWorkoutAlert),
        inAppDietMissedAlert: Boolean(nextPrefs.inAppDietMissedAlert),
      },
    });
    setNotificationPrefs(nextPrefs);
  }

  const unreadMessageCount = threads.filter((t) => t.unread).length;
  const openHelpCount = helpRequests.filter((r) => r.statusLower === "open").length;

  return (
    <AppContext.Provider
      value={{
        isHydrated,
        isAuthenticated,
        isLoadingData,
        dataError,
        staffUser,
        staffProfile: staffUser || { fullName: "", email: "", role: "Staff" },
        overview,
        users,
        threads,
        helpRequests,
        foods,
        videos,
        staffMembers,
        dailyTargets,
        notificationPrefs,
        activityLog,
        unreadMessageCount,
        openHelpCount,
        refreshAll,
        login,
        registerStaff,
        logout,
        markThreadRead,
        sendMessage,
        resolveHelpRequest,
        reopenHelpRequest,
        addFood,
        updateFood,
        deleteFood,
        addVideo,
        updateVideo,
        deleteVideo,
        updateStaffProfile,
        inviteStaffMember,
        removeStaffMember,
        updateDailyTargets,
        updateNotificationPrefs,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useAppContext must be used within an AppProvider");
  }
  return context;
}
