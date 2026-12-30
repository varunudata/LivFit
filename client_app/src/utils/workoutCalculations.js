import { formatDateKey, shiftDateKey } from "../data/mockFoods.js";

export function filterWorkouts(videos, { search = "", duration = null, intensity = null, postOpStage = null } = {}) {
  const normalizedSearch = search.trim().toLowerCase();

  return videos.filter((video) => {
    if (normalizedSearch) {
      const hay = `${video.title} ${video.cardTitle} ${video.description} ${video.intensity}`.toLowerCase();
      if (!hay.includes(normalizedSearch)) return false;
    }
    if (duration && video.durationBucket !== duration) return false;
    if (intensity && video.intensity !== intensity) return false;
    if (postOpStage && video.postOpStage !== postOpStage) return false;
    return true;
  });
}

export function getWeekDateKeys(anchorDateKey) {
  const [y, m, d] = anchorDateKey.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  const dayOfWeek = dt.getDay();
  const diffToMon = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const monKey = shiftDateKey(anchorDateKey, diffToMon);
  return Array.from({ length: 7 }, (_, i) => shiftDateKey(monKey, i));
}

export function getMonthDateKeys(year, monthIndex) {
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  return Array.from({ length: daysInMonth }, (_, i) =>
    formatDateKey(new Date(year, monthIndex, i + 1)),
  );
}

export function computeWeeklyStreak(workoutHistory, referenceDate = new Date()) {
  const todayKey = formatDateKey(referenceDate);
  const weekKeys = getWeekDateKeys(todayKey);
  const labels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const completedSet = new Set(workoutHistory.map((item) => item.dateKey));

  const days = weekKeys.map((dateKey, idx) => ({
    label: labels[idx],
    dateKey,
    completed: completedSet.has(dateKey),
  }));

  const completedCount = days.filter((d) => d.completed).length;
  const weeklyMinutes = workoutHistory
    .filter((item) => weekKeys.includes(item.dateKey))
    .reduce((acc, item) => acc + (item.durationMinutes || 0), 0);

  return {
    days,
    completedCount,
    weeklyMinutes,
  };
}

export function computeWorkoutPeriodSummary(workoutHistory, dateKeys, targetSessions = 5) {
  const dateSet = new Set(dateKeys);
  const matching = workoutHistory.filter((entry) => dateSet.has(entry.dateKey));

  let caloriesBurned = 0;
  let totalMinutes = 0;
  let totalExercises = 0;
  const byWorkout = new Map();

  for (const session of matching) {
    caloriesBurned += session.caloriesBurned || 0;
    totalMinutes += session.durationMinutes || 0;
    totalExercises += session.exercises || 0;

    const existing = byWorkout.get(session.title) || {
      title: session.title,
      dates: new Set(),
      sets: 0,
    };
    existing.dates.add(session.dateKey);
    existing.sets += session.sets || 1;
    byWorkout.set(session.title, existing);
  }

  const rows = Array.from(byWorkout.values()).map((entry) => ({
    workout: entry.title,
    days: entry.dates.size,
    sets: entry.sets,
  }));

  const totalSets = rows.reduce((acc, row) => acc + row.sets, 0);
  const uniqueDays = new Set(matching.map((m) => m.dateKey)).size;
  const goalCompletionPct =
    targetSessions > 0
      ? Math.min(100, Math.round((uniqueDays / targetSessions) * 100))
      : 0;

  return {
    sessionsCount: matching.length,
    uniqueDays,
    caloriesBurned,
    totalMinutes,
    totalExercises,
    totalSets,
    goalCompletionPct,
    rows,
  };
}

export function isValidExternalVideoUrl(url) {
  if (typeof url !== "string") return false;
  const trimmed = url.trim();
  return /^https?:\/\/\S+$/i.test(trimmed);
}

export function formatMinutesToDuration(totalMinutes) {
  const hrs = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  if (hrs === 0) return `${mins} min`;
  if (mins === 0) return `${hrs} h`;
  return `${hrs} h ${mins}`;
}
