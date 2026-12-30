import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  createEmptyDayMeals,
  FOOD_LIBRARY,
  formatDateKey,
  MEAL_SLOTS,
  shiftDateKey,
} from "../data/mockFoods";
import { INITIAL_WORKOUT_CHECKLIST } from "../data/mockWorkouts";
import {
  extractApiErrorMessage,
  registerUnauthorizedHandler,
  setApiAuthToken,
} from "../services/api";
import { authService } from "../services/auth.service";
import { careApiService } from "../services/careApi.service";
import {
  normalizeHelpRequest,
  upsertHelpRequest,
} from "../utils/helpRequestUtils";
import {
  canAccessMeldCalculator,
  getDefaultNutritionTargets,
  getDefaultWorkoutGoals,
  needsInitialRoleSelection,
} from "../utils/roleAccess";
import {
  clearStoredRefreshToken,
  getStoredRefreshToken,
  setStoredRefreshToken,
} from "../utils/tokenStorage";

const AppContext = createContext(undefined);

function mapBackendUser(u) {
  if (!u) return null;
  const fullName =
    u.profile?.displayName ||
    `${u.profile?.firstName || ""} ${u.profile?.lastName || ""}`.trim() ||
    u.email;
  const prefs = u.settings?.preferences || {};
  return {
    id: u.id,
    email: u.email,
    phone: u.profile?.phone || "",
    fullName,
    firstName: u.profile?.firstName || "",
    lastName: u.profile?.lastName || "",
    role: u.role,
    roleSelectedAt: u.roleSelectedAt ?? null,
    verified: true,
    surgeryWeek: u.profile?.surgeryWeek ?? 0,
    meldAtSetup: u.role === "RECIPIENT" ? (u.profile?.meldAtSetup ?? null) : null,
    savedMeldInputs: prefs.savedMeldInputs || null,
  };
}

function mapFoodFromApi(f) {
  return {
    id: f.id,
    name: f.name,
    tableLabel: `${f.name} (${f.servingUnit || f.unit || "serving"})`,
    unit: f.servingUnit || f.unit || "serving",
    kcal: Number(f.kcal ?? f.calories ?? 0),
    protein: Number(f.protein ?? f.proteinGrams ?? 0),
    carbs: Number(f.carbs ?? f.carbsGrams ?? 0),
    fat: Number(f.fat ?? f.fatGrams ?? 0),
    salt: Number(f.salt ?? f.saltGrams ?? 0),
    fluid: Number(f.fluid ?? f.fluidMl ?? 0),
  };
}

function mapVideoFromApi(v) {
  const catUpper = String(v.category || "").toUpperCase().includes("LOWER")
    ? "LOWER_BODY"
    : "UPPER_BODY";
  const intensityUpper = String(v.intensity || v.difficultyLevel || "EASY").toUpperCase();
  const durationMinutes = Number(v.durationMinutes) || 10;
  const fromWeek = Number(v.fromWeek ?? v.suitableFromWeek ?? 0);
  const postOpStage =
    fromWeek <= 1 ? "<1_WEEK" : fromWeek <= 4 ? "<4_WEEKS" : ">4_WEEKS";
  const durationBucket =
    durationMinutes < 10 ? "<10" : durationMinutes <= 20 ? "<20" : ">20";

  return {
    id: v.id,
    title: v.title,
    cardTitle: v.title,
    category: catUpper,
    categoryLabel: v.category || "Upper body",
    durationMinutes,
    durationLabel: v.duration || `${durationMinutes}:00`,
    durationBucket,
    intensity: intensityUpper,
    postOpStage,
    suitableFromWeek: fromWeek,
    estimatedCalories: Number(v.estimatedCalories) || durationMinutes * 8,
    sets: Number(v.setsCount) || 2,
    exercises: Number(v.exercisesCount) || 2,
    videoUrl: v.videoUrl || "",
    imageKey: catUpper === "LOWER_BODY" ? "bands" : "dumbbells",
    videoHeroKey: "videoHero",
    description: v.description || "Guided recovery workout routine.",
  };
}

function buildDietMapFromLogs(logs) {
  const map = {};
  for (const log of logs || []) {
    const dk = log.date;
    if (!map[dk]) {
      map[dk] = createEmptyDayMeals();
    }
    const slotKey = log.mealType === "SNACK" ? "EVENING_SNACK" : log.mealType;
    if (!map[dk][slotKey]) {
      map[dk][slotKey] = [];
    }
    for (const item of log.items || []) {
      map[dk][slotKey].push({
        id: item.id,
        foodId: item.foodItemId || item.name,
        foodItemId: item.foodItemId || null,
        customName: item.name,
        unit: item.unit,
        quantity: Number(item.quantity) || 1,
        kcalPerUnit: Number(item.quantity) ? Number(item.kcal) / Number(item.quantity) : 0,
        proteinPerUnit: Number(item.quantity) ? Number(item.protein) / Number(item.quantity) : 0,
        carbsPerUnit: Number(item.quantity) ? Number(item.carbs) / Number(item.quantity) : 0,
        fatPerUnit: Number(item.quantity) ? Number(item.fat) / Number(item.quantity) : 0,
        saltPerUnit: Number(item.quantity) ? Number(item.salt) / Number(item.quantity) : 0,
        fluidPerUnit: Number(item.quantity) ? Number(item.fluid) / Number(item.quantity) : 0,
      });
    }
  }
  return map;
}

function toApiMealsPayload(dayMeals, foodLibrary) {
  const foodById = new Map(foodLibrary.map((f) => [f.id, f]));
  return MEAL_SLOTS.map((slot) => ({
    mealType: slot.key,
    items: (dayMeals[slot.key] || []).map((item) => {
      const refFood = foodById.get(item.foodItemId || item.foodId);
      const isUuid =
        typeof (item.foodItemId || item.foodId) === "string" &&
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
          item.foodItemId || item.foodId,
        );
      return {
        foodItemId: isUuid ? item.foodItemId || item.foodId : null,
        customName: refFood?.name || item.customName || "Food item",
        quantity: Number(item.quantity) || 1,
        unit: refFood?.unit || item.unit || "serving",
        calories: refFood?.kcal ?? item.kcalPerUnit ?? 0,
        proteinGrams: refFood?.protein ?? item.proteinPerUnit ?? 0,
        carbsGrams: refFood?.carbs ?? item.carbsPerUnit ?? 0,
        fatGrams: refFood?.fat ?? item.fatPerUnit ?? 0,
        saltGrams: refFood?.salt ?? item.saltPerUnit ?? 0,
        fluidMl: refFood?.fluid ?? item.fluidPerUnit ?? 0,
      };
    }),
  }));
}

export function AppProvider({ children }) {
  const [isBootstrapping, setIsBootstrapping] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [pendingVerification, setPendingVerification] = useState(null);
  const [user, setUser] = useState(null);

  const [foodLibrary, setFoodLibrary] = useState(FOOD_LIBRARY);
  const [dietLogsByDate, setDietLogsByDate] = useState({});
  const dietLogsRef = useRef({});
  const [workoutVideos, setWorkoutVideos] = useState([]);
  const [workoutHistory, setWorkoutHistory] = useState([]);
  const [checklist, setChecklist] = useState(INITIAL_WORKOUT_CHECKLIST);
  const [journalEntries, setJournalEntries] = useState([]);
  const [remoteTargets, setRemoteTargets] = useState(null);
  const [helpRequests, setHelpRequests] = useState([]);
  const [helpRequestsLoading, setHelpRequestsLoading] = useState(false);
  const [helpRequestsError, setHelpRequestsError] = useState("");
  const [workspaceRefreshing, setWorkspaceRefreshing] = useState(false);
  const [workspaceError, setWorkspaceError] = useState("");

  useEffect(() => {
    dietLogsRef.current = dietLogsByDate;
  }, [dietLogsByDate]);

  const clearSessionState = useCallback(() => {
    setApiAuthToken(null);
    setIsAuthenticated(false);
    setPendingVerification(null);
    setUser(null);
    dietLogsRef.current = {};
    setDietLogsByDate({});
    setWorkoutVideos([]);
    setWorkoutHistory([]);
    setJournalEntries([]);
    setHelpRequests([]);
    setHelpRequestsLoading(false);
    setHelpRequestsError("");
    setWorkspaceRefreshing(false);
    setWorkspaceError("");
  }, []);

  const loadUserWorkspace = useCallback(async () => {
    const todayKey = formatDateKey(new Date());
    const fromKey = shiftDateKey(todayKey, -45);

    try {
      const [
        foodsRes,
        dietRes,
        videosRes,
        workoutsRes,
        progressRes,
        settingsRes,
        helpRes,
      ] = await Promise.all([
        careApiService.getFoods(),
        careApiService.getDietLogs({ from: fromKey, to: todayKey }),
        careApiService.getVideos(),
        careApiService.getWorkoutSessions(),
        careApiService.getProgressEntries(),
        careApiService.getSettings(),
        careApiService.getHelpRequests().catch(() => null),
      ]);

      if (Array.isArray(foodsRes) && foodsRes.length > 0) {
        setFoodLibrary(foodsRes.map(mapFoodFromApi));
      }
      const nextDietMap = buildDietMapFromLogs(dietRes);
      dietLogsRef.current = nextDietMap;
      setDietLogsByDate(nextDietMap);
      setWorkoutVideos((videosRes || []).map(mapVideoFromApi));
      setWorkoutHistory(workoutsRes || []);
      setJournalEntries(progressRes || []);
      if (settingsRes?.dailyTargets) {
        setRemoteTargets(settingsRes.dailyTargets);
      }
      if (Array.isArray(helpRes)) {
        setHelpRequests(helpRes.map(normalizeHelpRequest));
        setHelpRequestsError("");
      }
      setWorkspaceError("");
    } catch (err) {
      setWorkspaceError(
        extractApiErrorMessage(err, "Unable to sync your latest data."),
      );
      throw err;
    }
  }, []);

  const refreshWorkspace = useCallback(async () => {
    setWorkspaceRefreshing(true);
    try {
      await loadUserWorkspace();
    } catch {
      // workspaceError state handles UI feedback cleanly
    } finally {
      setWorkspaceRefreshing(false);
    }
  }, [loadUserWorkspace]);

  // Restore session on app launch from SecureStore
  useEffect(() => {
    registerUnauthorizedHandler(() => {
      clearSessionState();
    });

    let active = true;
    (async () => {
      try {
        const storedRefresh = await getStoredRefreshToken();
        if (!storedRefresh) return;

        const data = await authService.refresh(storedRefresh);
        if (!active) return;

        if (!["DONOR", "RECIPIENT"].includes(data?.user?.role)) {
          await authService.logout(data?.refreshToken || storedRefresh).catch(() => {});
          await clearStoredRefreshToken();
          return;
        }

        if (data.refreshToken) {
          await setStoredRefreshToken(data.refreshToken);
        }
        setApiAuthToken(data.accessToken);
        setUser(mapBackendUser(data.user));
        setIsAuthenticated(true);
        await loadUserWorkspace();
      } catch {
        await clearStoredRefreshToken();
        if (active) clearSessionState();
      } finally {
        if (active) setIsBootstrapping(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [clearSessionState, loadUserWorkspace]);

  async function login({ email, password }) {
    const data = await authService.login({ email, password });

    if (!["DONOR", "RECIPIENT"].includes(data?.user?.role)) {
      await authService.logout(data?.refreshToken).catch(() => {});
      throw new Error(
        "This mobile app is for Donor and Recipient accounts. Staff and Admins should sign in on the LIVfit Care web dashboard.",
      );
    }

    if (data.refreshToken) {
      await setStoredRefreshToken(data.refreshToken);
    }
    setApiAuthToken(data.accessToken);
    setUser(mapBackendUser(data.user));
    setIsAuthenticated(true);
    await loadUserWorkspace();
  }

  async function registerAccount({ fullName, email, password, phone, role = "RECIPIENT" }) {
    const parts = fullName.trim().split(/\s+/);
    const firstName = parts[0] || fullName.trim();
    const lastName = parts.slice(1).join(" ") || "Member";

    const data = await authService.register({
      email: email.trim().toLowerCase(),
      password,
      firstName,
      lastName,
      role,
      phone,
    });

    if (data.refreshToken) {
      await setStoredRefreshToken(data.refreshToken);
    }
    setApiAuthToken(data.accessToken);
    setUser(mapBackendUser(data.user));
    setIsAuthenticated(true);
    await loadUserWorkspace();
  }

  async function selectRole(role) {
    const updatedUser = await careApiService.updateProfile({ role });
    setUser(mapBackendUser(updatedUser));
  }

  async function updateProfile({ fullName, phone, surgeryWeek }) {
    const payload = {};
    if (fullName !== undefined && fullName.trim()) {
      const parts = fullName.trim().split(/\s+/);
      payload.firstName = parts[0] || fullName.trim();
      payload.lastName = parts.slice(1).join(" ") || user?.lastName || "Member";
      payload.displayName = fullName.trim();
    }
    if (phone !== undefined) {
      payload.phone = phone.trim() || null;
    }
    if (surgeryWeek !== undefined && surgeryWeek !== "") {
      payload.surgeryWeek = Number(surgeryWeek);
    }
    const updatedUser = await careApiService.updateProfile(payload);
    setUser(mapBackendUser(updatedUser));
  }

  async function saveMeldInputs(values) {
    if (!user || !canAccessMeldCalculator(user.role)) {
      return false;
    }
    const payload = {
      ...values,
      savedAt: new Date().toISOString(),
    };
    await careApiService.updateMySettings({
      preferences: { savedMeldInputs: payload },
    });
    setUser((prev) => ({
      ...prev,
      savedMeldInputs: payload,
    }));
    return true;
  }

  async function logout() {
    try {
      const storedRefresh = await getStoredRefreshToken();
      await authService.logout(storedRefresh);
    } catch {
      // Clear local session regardless
    } finally {
      await clearStoredRefreshToken();
      clearSessionState();
    }
  }

  // --- Diet Tracker Mutations (optimistic local + persisted PUT) ---
  function getDayMeals(dateKey) {
    return dietLogsByDate[dateKey] || createEmptyDayMeals();
  }

  async function persistDayMeals(dateKey, dayMeals) {
    const apiMeals = toApiMealsPayload(dayMeals, foodLibrary);
    await careApiService.saveDietDay(dateKey, apiMeals);
  }

  async function saveDayMeals(dateKey, updatedMeals) {
    const prevDay = dietLogsRef.current[dateKey];
    const nextMap = { ...dietLogsRef.current, [dateKey]: updatedMeals };
    dietLogsRef.current = nextMap;
    setDietLogsByDate(nextMap);
    try {
      await persistDayMeals(dateKey, updatedMeals);
    } catch (err) {
      const rollback = { ...dietLogsRef.current };
      if (prevDay === undefined) {
        delete rollback[dateKey];
      } else {
        rollback[dateKey] = prevDay;
      }
      dietLogsRef.current = rollback;
      setDietLogsByDate(rollback);
      throw err;
    }
  }

  async function updateMealItemQuantity(dateKey, mealSlotKey, itemId, delta) {
    const prevDay = dietLogsRef.current[dateKey] || createEmptyDayMeals();
    const slotItems = prevDay[mealSlotKey] || [];
    const nextItems = slotItems
      .map((item) =>
        item.id === itemId
          ? { ...item, quantity: Math.max(0, item.quantity + delta) }
          : item,
      )
      .filter((item) => item.quantity > 0);
    const nextDay = { ...prevDay, [mealSlotKey]: nextItems };
    const nextMap = { ...dietLogsRef.current, [dateKey]: nextDay };
    dietLogsRef.current = nextMap;
    setDietLogsByDate(nextMap);
    try {
      await persistDayMeals(dateKey, nextDay);
    } catch (err) {
      const rollback = { ...dietLogsRef.current, [dateKey]: prevDay };
      dietLogsRef.current = rollback;
      setDietLogsByDate(rollback);
      throw err;
    }
  }

  async function changeMealItemFood(dateKey, mealSlotKey, itemId, nextFoodId) {
    const refFood = foodLibrary.find((f) => f.id === nextFoodId);
    const prevDay = dietLogsRef.current[dateKey] || createEmptyDayMeals();
    const slotItems = prevDay[mealSlotKey] || [];
    const nextDay = {
      ...prevDay,
      [mealSlotKey]: slotItems.map((item) =>
        item.id === itemId
          ? {
              ...item,
              foodId: nextFoodId,
              foodItemId: nextFoodId,
              customName: refFood?.name || item.customName,
              unit: refFood?.unit || item.unit,
            }
          : item,
      ),
    };
    const nextMap = { ...dietLogsRef.current, [dateKey]: nextDay };
    dietLogsRef.current = nextMap;
    setDietLogsByDate(nextMap);
    try {
      await persistDayMeals(dateKey, nextDay);
    } catch (err) {
      const rollback = { ...dietLogsRef.current, [dateKey]: prevDay };
      dietLogsRef.current = rollback;
      setDietLogsByDate(rollback);
      throw err;
    }
  }

  async function addMealItem(dateKey, mealSlotKey, foodId) {
    const targetFood =
      foodLibrary.find((f) => f.id === foodId) || foodLibrary[0];
    if (!targetFood) return;

    const prevDay = dietLogsRef.current[dateKey] || createEmptyDayMeals();
    const slotItems = prevDay[mealSlotKey] || [];
    const newItem = {
      id: `${mealSlotKey}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      foodId: targetFood.id,
      foodItemId: targetFood.id,
      customName: targetFood.name,
      unit: targetFood.unit,
      quantity: 1,
    };
    const nextDay = { ...prevDay, [mealSlotKey]: [...slotItems, newItem] };
    const nextMap = { ...dietLogsRef.current, [dateKey]: nextDay };
    dietLogsRef.current = nextMap;
    setDietLogsByDate(nextMap);
    try {
      await persistDayMeals(dateKey, nextDay);
    } catch (err) {
      const rollback = { ...dietLogsRef.current, [dateKey]: prevDay };
      dietLogsRef.current = rollback;
      setDietLogsByDate(rollback);
      throw err;
    }
  }

  // --- Workout Mutations (persisted POST) ---
  async function logCompletedWorkout(video) {
    const isUuid =
      typeof video.id === "string" &&
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        video.id,
      );
    const created = await careApiService.createWorkoutSession({
      workoutVideoId: isUuid ? video.id : null,
      title: video.title,
      category: video.categoryLabel || video.category,
      intensity: video.intensity,
      durationMinutes: Number(video.durationMinutes) || 10,
      caloriesBurned: Number(video.estimatedCalories) || undefined,
      exercisesCount: Number(video.exercises) || 1,
      setsCount: Number(video.sets) || 1,
      completed: true,
    });
    setWorkoutHistory((prev) => [created, ...prev]);
    return created;
  }

  function toggleChecklistItem(id) {
    setChecklist((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, checked: !item.checked } : item,
      ),
    );
  }

  async function addJournalEntry({ title, body }) {
    const created = await careApiService.createProgressEntry({
      metricType: "CUSTOM",
      metricLabel: title.trim(),
      value: 1,
      unit: "note",
      notes: body.trim(),
    });
    setJournalEntries((prev) => [created, ...prev]);
    return created;
  }

  async function deleteJournalEntry(entryId) {
    await careApiService.deleteProgressEntry(entryId);
    setJournalEntries((prev) => prev.filter((e) => e.id !== entryId));
  }

  // --- Help Requests & Care Team Messages ---
  const refreshHelpRequests = useCallback(async () => {
    setHelpRequestsLoading(true);
    setHelpRequestsError("");
    try {
      const items = await careApiService.getHelpRequests();
      setHelpRequests((items || []).map(normalizeHelpRequest));
      return items;
    } catch (err) {
      const message = extractApiErrorMessage(
        err,
        "Unable to load help requests.",
      );
      setHelpRequestsError(message);
      throw err;
    } finally {
      setHelpRequestsLoading(false);
    }
  }, []);

  const createHelpRequest = useCallback(
    async ({ subject, body, priority = "MEDIUM" }) => {
      setHelpRequestsError("");
      const created = await careApiService.createHelpRequest({
        subject,
        body,
        priority,
      });
      const normalized = normalizeHelpRequest(created);
      setHelpRequests((prev) => upsertHelpRequest(prev, created));
      return normalized;
    },
    [],
  );

  const replyToHelpRequest = useCallback(async (requestId, body) => {
    setHelpRequestsError("");
    const updated = await careApiService.replyToHelpRequest(requestId, body);
    const normalized = normalizeHelpRequest(updated);
    setHelpRequests((prev) => upsertHelpRequest(prev, updated));
    return normalized;
  }, []);

  const needsRoleSelection = Boolean(
    isAuthenticated && needsInitialRoleSelection(user),
  );
  const nutritionTargets = remoteTargets || getDefaultNutritionTargets(user?.role);
  const workoutGoals = getDefaultWorkoutGoals(user?.role);

  return (
    <AppContext.Provider
      value={{
        isBootstrapping,
        isAuthenticated,
        needsRoleSelection,
        pendingVerification,
        setPendingVerification,
        user,
        nutritionTargets,
        workoutGoals,
        foodLibrary,
        dietLogsByDate,
        workoutVideos,
        workoutHistory,
        checklist,
        journalEntries,
        helpRequests,
        helpRequestsLoading,
        helpRequestsError,
        workspaceRefreshing,
        workspaceError,
        loadUserWorkspace,
        refreshWorkspace,
        login,
        registerAccount,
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
        deleteJournalEntry,
        refreshHelpRequests,
        createHelpRequest,
        replyToHelpRequest,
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
