"use client";

import React, { createContext, useContext, useState, useSyncExternalStore } from "react";
import {
  INITIAL_ACTIVITY_LOG,
  INITIAL_DAILY_TARGETS,
  INITIAL_FOODS,
  INITIAL_HELP_REQUESTS,
  INITIAL_MESSAGES,
  INITIAL_NOTIFICATION_PREFS,
  INITIAL_STAFF_MEMBERS,
  INITIAL_STAFF_PROFILE,
  INITIAL_USERS,
  INITIAL_VIDEOS,
} from "@/data/mockCareData";
import {
  countOpenHelpRequests,
  countUnreadThreads,
  formatDurationLabel,
} from "@/utils/dashboardUtils";

const AUTH_STORAGE_KEY = "livfit_care_auth_v1";

const AppContext = createContext(undefined);

function readPersistedAuth() {
  if (typeof window === "undefined") {
    return { isAuthenticated: false, staffUser: null };
  }
  try {
    const raw = window.sessionStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return { isAuthenticated: false, staffUser: null };
    const parsed = JSON.parse(raw);
    if (parsed && parsed.isAuthenticated && parsed.staffUser) {
      return parsed;
    }
  } catch {
    // Ignore storage read failures
  }
  return { isAuthenticated: false, staffUser: null };
}

function writePersistedAuth(payload) {
  if (typeof window === "undefined") return;
  try {
    if (!payload) {
      window.sessionStorage.removeItem(AUTH_STORAGE_KEY);
    } else {
      window.sessionStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(payload));
    }
  } catch {
    // Ignore storage write failures
  }
}

const EMPTY_AUTH = { isAuthenticated: false, staffUser: null };

function subscribeAuth() {
  return () => {};
}

export function AppProvider({ children }) {
  const isClient = useSyncExternalStore(
    subscribeAuth,
    () => true,
    () => false,
  );
  const [authOverride, setAuthOverride] = useState(null);
  const authState =
    authOverride !== null
      ? authOverride
      : isClient
        ? readPersistedAuth()
        : EMPTY_AUTH;
  const setAuthState = setAuthOverride;
  const [pendingSignup, setPendingSignup] = useState(null);

  const [users] = useState(INITIAL_USERS);
  const [threads, setThreads] = useState(INITIAL_MESSAGES);
  const [helpRequests, setHelpRequests] = useState(INITIAL_HELP_REQUESTS);
  const [foods, setFoods] = useState(INITIAL_FOODS);
  const [videos, setVideos] = useState(INITIAL_VIDEOS);

  const [staffProfile, setStaffProfile] = useState(INITIAL_STAFF_PROFILE);
  const [staffMembers, setStaffMembers] = useState(INITIAL_STAFF_MEMBERS);
  const [dailyTargets, setDailyTargets] = useState(INITIAL_DAILY_TARGETS);
  const [notificationPrefs, setNotificationPrefs] = useState(
    INITIAL_NOTIFICATION_PREFS,
  );
  const [activityLog, setActivityLog] = useState(INITIAL_ACTIVITY_LOG);

  function addActivityLog(action) {
    const entry = {
      id: `al-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      actor: staffProfile.fullName,
      action,
      when: "Just now",
    };
    setActivityLog((prev) => [entry, ...prev]);
  }

  function login({ email }) {
    const normalized = email.trim().toLowerCase();
    const derivedName =
      normalized.split("@")[0].replace(/[._-]+/g, " ")
        .split(" ")
        .filter(Boolean)
        .map((p) => p[0].toUpperCase() + p.slice(1))
        .join(" ") || staffProfile.fullName;

    const nextUser = {
      fullName:
        normalized === INITIAL_STAFF_PROFILE.email
          ? INITIAL_STAFF_PROFILE.fullName
          : derivedName,
      email: normalized,
      role: "Admin",
    };
    const nextAuth = { isAuthenticated: true, staffUser: nextUser };
    setStaffProfile(nextUser);
    setAuthState(nextAuth);
    writePersistedAuth(nextAuth);
  }

  function startSignUp({ fullName, email }) {
    setPendingSignup({
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      role: "Doctor",
    });
  }

  function completeVerification() {
    const nextUser = pendingSignup || {
      fullName: staffProfile.fullName,
      email: staffProfile.email,
      role: "Admin",
    };
    const nextAuth = { isAuthenticated: true, staffUser: nextUser };
    setStaffProfile(nextUser);
    setAuthState(nextAuth);
    setPendingSignup(null);
    writePersistedAuth(nextAuth);
  }

  function logout() {
    setAuthState({ isAuthenticated: false, staffUser: null });
    setPendingSignup(null);
    writePersistedAuth(null);
  }

  // --- Messages ---
  function markThreadRead(threadId) {
    setThreads((prev) =>
      prev.map((t) => (t.id === threadId ? { ...t, unread: false } : t)),
    );
  }

  function sendMessage(threadId, text) {
    const trimmed = text.trim();
    if (!trimmed) return;
    setThreads((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              unread: false,
              preview: `You: ${trimmed}`,
              messages: [
                ...t.messages,
                {
                  id: `msg-${Date.now()}`,
                  sender: "staff",
                  text: trimmed,
                  timestamp: "Just now",
                },
              ],
            }
          : t,
      ),
    );
    const target = threads.find((t) => t.id === threadId);
    if (target) {
      addActivityLog(`Replied to ${target.userName}`);
    }
  }

  // --- Help Requests ---
  function resolveHelpRequest(requestId) {
    setHelpRequests((prev) =>
      prev.map((r) => (r.id === requestId ? { ...r, status: "resolved" } : r)),
    );
    const req = helpRequests.find((r) => r.id === requestId);
    if (req) {
      addActivityLog(`Resolved help request from ${req.userName}`);
    }
  }

  function reopenHelpRequest(requestId) {
    setHelpRequests((prev) =>
      prev.map((r) => (r.id === requestId ? { ...r, status: "open" } : r)),
    );
    const req = helpRequests.find((r) => r.id === requestId);
    if (req) {
      addActivityLog(`Reopened help request from ${req.userName}`);
    }
  }

  // --- Food Library CRUD ---
  function addFood(foodData) {
    const nextFood = {
      id: `f-${Date.now()}`,
      name: foodData.name.trim(),
      unit: foodData.unit,
      kcal: Number(foodData.kcal),
      protein: Number(foodData.protein),
      carbs: Number(foodData.carbs),
      fat: Number(foodData.fat),
      salt: Number(foodData.salt),
      fluid: Number(foodData.fluid),
    };
    setFoods((prev) => [...prev, nextFood]);
    addActivityLog(`Added food item "${nextFood.name}"`);
    return nextFood;
  }

  function updateFood(foodId, foodData) {
    setFoods((prev) =>
      prev.map((f) =>
        f.id === foodId
          ? {
              ...f,
              name: foodData.name.trim(),
              unit: foodData.unit,
              kcal: Number(foodData.kcal),
              protein: Number(foodData.protein),
              carbs: Number(foodData.carbs),
              fat: Number(foodData.fat),
              salt: Number(foodData.salt),
              fluid: Number(foodData.fluid),
            }
          : f,
      ),
    );
    addActivityLog(`Updated food item "${foodData.name.trim()}"`);
  }

  function deleteFood(foodId) {
    const target = foods.find((f) => f.id === foodId);
    setFoods((prev) => prev.filter((f) => f.id !== foodId));
    if (target) {
      addActivityLog(`Deleted food item "${target.name}"`);
    }
  }

  // --- Workout Videos CRUD ---
  function addVideo(videoData) {
    const nextVideo = {
      id: `v-${Date.now()}`,
      title: videoData.title.trim(),
      category: videoData.category,
      intensity: videoData.intensity,
      duration: videoData.duration.trim(),
      durationLabel: formatDurationLabel(videoData.duration.trim()),
      fromWeek: Number(videoData.fromWeek),
      sourceType: videoData.sourceType,
      videoUrl: videoData.sourceType === "link" ? videoData.videoUrl.trim() : "",
      fileName: videoData.sourceType === "file" ? videoData.fileName.trim() : "",
    };
    setVideos((prev) => [...prev, nextVideo]);
    addActivityLog(`Uploaded workout video "${nextVideo.title}"`);
    return nextVideo;
  }

  function updateVideo(videoId, videoData) {
    setVideos((prev) =>
      prev.map((v) =>
        v.id === videoId
          ? {
              ...v,
              title: videoData.title.trim(),
              category: videoData.category,
              intensity: videoData.intensity,
              duration: videoData.duration.trim(),
              durationLabel: formatDurationLabel(videoData.duration.trim()),
              fromWeek: Number(videoData.fromWeek),
              sourceType: videoData.sourceType,
              videoUrl:
                videoData.sourceType === "link" ? videoData.videoUrl.trim() : "",
              fileName:
                videoData.sourceType === "file" ? videoData.fileName.trim() : "",
            }
          : v,
      ),
    );
    addActivityLog(`Updated workout video "${videoData.title.trim()}"`);
  }

  function deleteVideo(videoId) {
    const target = videos.find((v) => v.id === videoId);
    setVideos((prev) => prev.filter((v) => v.id !== videoId));
    if (target) {
      addActivityLog(`Deleted workout video "${target.title}"`);
    }
  }

  // --- Settings CRUD ---
  function updateStaffProfile({ fullName, email }) {
    const updated = {
      ...staffProfile,
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
    };
    setStaffProfile(updated);
    const nextAuth = { isAuthenticated: authState.isAuthenticated, staffUser: updated };
    setAuthState(nextAuth);
    if (authState.isAuthenticated) {
      writePersistedAuth(nextAuth);
    }
    addActivityLog("Updated admin profile details");
  }

  function inviteStaffMember({ fullName, email, role }) {
    const member = {
      id: `st-${Date.now()}`,
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      role,
      status: "Invited",
    };
    setStaffMembers((prev) => [...prev, member]);
    addActivityLog(`Invited ${member.fullName} as ${member.role}`);
    return member;
  }

  function removeStaffMember(memberId) {
    const target = staffMembers.find((m) => m.id === memberId);
    setStaffMembers((prev) => prev.filter((m) => m.id !== memberId));
    if (target) {
      addActivityLog(`Removed staff account ${target.fullName}`);
    }
  }

  function updateDailyTargets(nextTargets) {
    setDailyTargets({
      calories: Number(nextTargets.calories),
      protein: Number(nextTargets.protein),
      carbs: Number(nextTargets.carbs),
      fat: Number(nextTargets.fat),
      salt: Number(nextTargets.salt),
      fluid: Number(nextTargets.fluid),
    });
    addActivityLog("Updated default daily nutrition targets");
  }

  function updateNotificationPrefs(nextPrefs) {
    setNotificationPrefs(nextPrefs);
    addActivityLog("Updated notification preferences");
  }

  const unreadMessageCount = countUnreadThreads(threads);
  const openHelpCount = countOpenHelpRequests(helpRequests);

  return (
    <AppContext.Provider
      value={{
        isHydrated: isClient,
        isAuthenticated: authState.isAuthenticated,
        staffUser: authState.staffUser,
        pendingSignup,
        users,
        threads,
        helpRequests,
        foods,
        videos,
        staffProfile,
        staffMembers,
        dailyTargets,
        notificationPrefs,
        activityLog,
        unreadMessageCount,
        openHelpCount,
        login,
        startSignUp,
        completeVerification,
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
