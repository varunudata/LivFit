import React, { createContext, useContext, useState } from "react";
import {
  buildInitialDietLogs,
  createEmptyDayMeals,
  FOOD_LIBRARY,
  formatDateKey,
} from "../data/mockFoods";
import {
  buildInitialWorkoutHistory,
  INITIAL_WORKOUT_CHECKLIST,
  WORKOUT_VIDEOS,
} from "../data/mockWorkouts";
import {
  canAccessMeldCalculator,
  getDefaultNutritionTargets,
  getDefaultWorkoutGoals,
} from "../utils/roleAccess";

const AppContext = createContext(undefined);

function maskContact(channel, contact) {
  if (!contact) return "";
  if (channel === "email") {
    const [local, domain] = contact.split("@");
    if (!domain) return contact;
    const prefix = local.slice(0, 1);
    return `${prefix}•••@${domain}`;
  }
  const visible = contact.slice(-4);
  return `••••••${visible}`;
}

export function AppProvider({ children }) {
  const [isReady, setIsReady] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [pendingVerification, setPendingVerification] = useState(null);
  const [user, setUser] = useState(null);

  // Diet Tracker local state
  const [dietLogsByDate, setDietLogsByDate] = useState(() => buildInitialDietLogs());

  // Workout Buddy local state
  const [workoutHistory, setWorkoutHistory] = useState(() => buildInitialWorkoutHistory());
  const [checklist, setChecklist] = useState(INITIAL_WORKOUT_CHECKLIST);

  // Bottom dock Journal local state
  const [journalEntries, setJournalEntries] = useState([
    {
      id: "j-1",
      dateKey: formatDateKey(new Date()),
      title: "Feeling steady after morning walk",
      body: "Kept water intake steady and stayed within daily salt target.",
    },
  ]);

  function login({ email, rememberMe = false }) {
    const normalized = email.trim().toLowerCase();
    const derivedName = normalized.split("@")[0].replace(/[._-]+/g, " ");
    const formattedName =
      derivedName
        .split(" ")
        .filter(Boolean)
        .map((part) => part[0].toUpperCase() + part.slice(1))
        .join(" ") || "Maheshwaran";

    setUser((prev) => ({
      id: prev?.id || "local-user-1",
      email: normalized,
      phone: prev?.phone || "",
      fullName: prev?.fullName || formattedName,
      role: prev?.role || null, // Routes to ChooseRole if no role yet
      verified: true,
      rememberMe,
      surgeryWeek: prev?.surgeryWeek ?? 6,
      savedMeldInputs: prev?.savedMeldInputs ?? null,
    }));
    setIsAuthenticated(true);
  }

  function loginWithGoogle() {
    setUser((prev) => ({
      id: prev?.id || "local-google-user",
      email: prev?.email || "maheshwaran@gmail.com",
      phone: prev?.phone || "",
      fullName: prev?.fullName || "Maheshwaran",
      role: prev?.role || null,
      verified: true,
      rememberMe: true,
      surgeryWeek: prev?.surgeryWeek ?? 6,
      savedMeldInputs: prev?.savedMeldInputs ?? null,
    }));
    setIsAuthenticated(true);
  }

  function startSignUp({ fullName, channel, contact }) {
    const trimmedName = fullName.trim();
    const trimmedContact = contact.trim();
    setPendingVerification({
      fullName: trimmedName,
      channel,
      contact: trimmedContact,
      maskedTarget: maskContact(channel, trimmedContact),
      email: channel === "email" ? trimmedContact.toLowerCase() : "",
      phone: channel === "phone" ? trimmedContact : "",
    });
  }

  function completeVerification() {
    const pending = pendingVerification;
    setUser({
      id: `local-${Date.now()}`,
      email: pending?.email || "member@livfit.app",
      phone: pending?.phone || "",
      fullName: pending?.fullName || "Maheshwaran",
      role: null,
      verified: true,
      rememberMe: true,
      surgeryWeek: 4,
      savedMeldInputs: null,
    });
    setPendingVerification(null);
    setIsAuthenticated(true);
  }

  function selectRole(role) {
    setUser((prev) => ({
      ...(prev || {
        id: "local-user-1",
        email: "maheshwaran@gmail.com",
        phone: "",
        fullName: "Maheshwaran",
        verified: true,
        surgeryWeek: 6,
        savedMeldInputs: null,
      }),
      role,
    }));
    setIsAuthenticated(true);
  }

  function updateProfile({ fullName, phone, surgeryWeek }) {
    setUser((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        fullName: fullName !== undefined ? fullName.trim() : prev.fullName,
        phone: phone !== undefined ? phone.trim() : prev.phone,
        surgeryWeek:
          surgeryWeek !== undefined && surgeryWeek !== ""
            ? Number(surgeryWeek)
            : prev.surgeryWeek,
      };
    });
  }

  function saveMeldInputs(values) {
    if (!user || !canAccessMeldCalculator(user.role)) {
      return false;
    }
    setUser((prev) => ({
      ...prev,
      savedMeldInputs: {
        ...values,
        savedAt: new Date().toISOString(),
      },
    }));
    return true;
  }

  function logout() {
    setIsAuthenticated(false);
    setPendingVerification(null);
    setUser(null);
  }

  // --- Diet Tracker Mutations ---
  function getDayMeals(dateKey) {
    return dietLogsByDate[dateKey] || createEmptyDayMeals();
  }

  function saveDayMeals(dateKey, updatedMeals) {
    setDietLogsByDate((prev) => ({
      ...prev,
      [dateKey]: updatedMeals,
    }));
  }

  function updateMealItemQuantity(dateKey, mealSlotKey, itemId, delta) {
    setDietLogsByDate((prev) => {
      const dayMeals = prev[dateKey] || createEmptyDayMeals();
      const slotItems = dayMeals[mealSlotKey] || [];
      const nextItems = slotItems
        .map((item) =>
          item.id === itemId
            ? { ...item, quantity: Math.max(0, item.quantity + delta) }
            : item,
        )
        .filter((item) => item.quantity > 0);
      return {
        ...prev,
        [dateKey]: {
          ...dayMeals,
          [mealSlotKey]: nextItems,
        },
      };
    });
  }

  function changeMealItemFood(dateKey, mealSlotKey, itemId, nextFoodId) {
    setDietLogsByDate((prev) => {
      const dayMeals = prev[dateKey] || createEmptyDayMeals();
      const slotItems = dayMeals[mealSlotKey] || [];
      return {
        ...prev,
        [dateKey]: {
          ...dayMeals,
          [mealSlotKey]: slotItems.map((item) =>
            item.id === itemId ? { ...item, foodId: nextFoodId } : item,
          ),
        },
      };
    });
  }

  function addMealItem(dateKey, mealSlotKey, foodId = FOOD_LIBRARY[0].id) {
    setDietLogsByDate((prev) => {
      const dayMeals = prev[dateKey] || createEmptyDayMeals();
      const slotItems = dayMeals[mealSlotKey] || [];
      const newItem = {
        id: `${mealSlotKey}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        foodId,
        quantity: 1,
      };
      return {
        ...prev,
        [dateKey]: {
          ...dayMeals,
          [mealSlotKey]: [...slotItems, newItem],
        },
      };
    });
  }

  // --- Workout Mutations ---
  function logCompletedWorkout(video) {
    const entry = {
      id: `ws-${Date.now()}`,
      workoutId: video.id,
      title: video.title,
      category: video.category,
      dateKey: formatDateKey(new Date()),
      durationMinutes: video.durationMinutes,
      caloriesBurned: video.estimatedCalories,
      exercises: video.exercises,
      sets: video.sets,
      intensity: video.intensity,
    };
    setWorkoutHistory((prev) => [entry, ...prev]);
    return entry;
  }

  function toggleChecklistItem(id) {
    setChecklist((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, checked: !item.checked } : item,
      ),
    );
  }

  function addJournalEntry({ title, body }) {
    const entry = {
      id: `j-${Date.now()}`,
      dateKey: formatDateKey(new Date()),
      title: title.trim(),
      body: body.trim(),
    };
    setJournalEntries((prev) => [entry, ...prev]);
  }

  const nutritionTargets = getDefaultNutritionTargets(user?.role);
  const workoutGoals = getDefaultWorkoutGoals(user?.role);

  return (
    <AppContext.Provider
      value={{
        isReady,
        setIsReady,
        isAuthenticated,
        pendingVerification,
        user,
        nutritionTargets,
        workoutGoals,
        foodLibrary: FOOD_LIBRARY,
        dietLogsByDate,
        workoutVideos: WORKOUT_VIDEOS,
        workoutHistory,
        checklist,
        journalEntries,
        login,
        loginWithGoogle,
        startSignUp,
        completeVerification,
        selectRole,
        updateProfile,
        saveMeldInputs,
        logout,
        getDayMeals,
        saveDayMeals,
        updateMealItemQuantity,
        changeMealItemFood,
        addMealItem,
        logCompletedWorkout,
        toggleChecklistItem,
        addJournalEntry,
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
