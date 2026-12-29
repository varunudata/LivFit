import { prisma } from "../lib/prisma.js";
import { assertCanAccessPatient } from "../utils/access.js";
import {
  addDaysUtc,
  formatMonthYear,
  formatShortDate,
  formatWeekRangeLabel,
  getMonthRangeUtc,
  getWeekRangeUtc,
  parseDateKeyUtc,
  toDateKey,
} from "../utils/dates.js";

function formatSession(s) {
  const durationMinutes = s.durationMinutes ?? 10;
  return {
    id: s.id,
    userId: s.userId,
    workoutVideoId: s.workoutVideoId ?? null,
    workoutId: s.workoutVideoId ?? s.id,
    title: s.title,
    category: s.category ?? s.workoutVideo?.category ?? "Upper body",
    intensity: s.intensity ?? s.workoutVideo?.difficultyLevel ?? "Medium",
    performedAt: s.performedAt.toISOString(),
    dateKey: toDateKey(s.performedAt),
    durationMinutes,
    timeLabel: `${durationMinutes} min`,
    caloriesBurned: s.caloriesBurned ?? durationMinutes * 8,
    exercises: s.exercisesCount ?? 2,
    sets: s.setsCount ?? 2,
    status: s.completed ? "Done" : "Pending",
    completed: s.completed,
    notes: s.notes ?? null,
  };
}

export async function listWorkoutSessions(query, requester) {
  const targetUserId = query.userId || requester.id;
  await assertCanAccessPatient(requester, targetUserId);

  const dateFilter = {};
  if (query.from || query.to) {
    dateFilter.performedAt = {
      ...(query.from ? { gte: parseDateKeyUtc(query.from) } : {}),
      ...(query.to ? { lte: addDaysUtc(parseDateKeyUtc(query.to), 1) } : {}),
    };
  }

  const sessions = await prisma.workoutSession.findMany({
    where: {
      userId: targetUserId,
      ...dateFilter,
    },
    include: {
      workoutVideo: { select: { category: true, difficultyLevel: true } },
    },
    orderBy: { performedAt: "desc" },
  });

  return sessions.map(formatSession);
}

export async function createWorkoutSession(input, requester) {
  let refVideo = null;
  if (input.workoutVideoId) {
    refVideo = await prisma.workoutVideo.findUnique({
      where: { id: input.workoutVideoId },
    });
  }

  const durationMinutes = input.durationMinutes;
  const session = await prisma.workoutSession.create({
    data: {
      userId: requester.id,
      workoutVideoId: refVideo?.id ?? null,
      title: input.title || refVideo?.title || "Workout session",
      category: input.category || refVideo?.category || "Upper body",
      intensity: input.intensity || refVideo?.difficultyLevel || "Medium",
      performedAt: input.performedAt ? new Date(input.performedAt) : new Date(),
      durationMinutes,
      caloriesBurned:
        input.caloriesBurned ??
        refVideo?.estimatedCalories ??
        durationMinutes * 8,
      exercisesCount: input.exercisesCount ?? refVideo?.exercisesCount ?? 2,
      setsCount: input.setsCount ?? refVideo?.setsCount ?? 2,
      completed: input.completed ?? true,
      notes: input.notes ?? null,
    },
    include: {
      workoutVideo: { select: { category: true, difficultyLevel: true } },
    },
  });

  return formatSession(session);
}

export async function getWorkoutSummary(query, requester) {
  const targetUserId = query.userId || requester.id;
  await assertCanAccessPatient(requester, targetUserId);

  const period = query.period || "daily";
  const anchorKey = query.date || toDateKey(new Date());

  if (period === "daily") {
    const start = parseDateKeyUtc(anchorKey);
    const end = addDaysUtc(start, 1);
    const sessions = await prisma.workoutSession.findMany({
      where: {
        userId: targetUserId,
        performedAt: { gte: start, lt: end },
      },
      include: {
        workoutVideo: { select: { category: true, difficultyLevel: true } },
      },
      orderBy: { performedAt: "desc" },
    });

    const formatted = sessions.map(formatSession);
    return {
      period: "daily",
      date: anchorKey,
      label: formatShortDate(anchorKey),
      totals: {
        workouts: formatted.length,
        minutes: formatted.reduce((s, r) => s + r.durationMinutes, 0),
        calories: formatted.reduce((s, r) => s + r.caloriesBurned, 0),
        exercises: formatted.reduce((s, r) => s + r.exercises, 0),
      },
      rows: formatted.map((r) => ({
        id: r.id,
        video: r.title,
        intensity: r.intensity,
        time: `${r.durationMinutes} min`,
        status: r.status,
      })),
    };
  }

  const range =
    period === "weekly" ? getWeekRangeUtc(anchorKey) : getMonthRangeUtc(anchorKey);
  const label =
    period === "weekly"
      ? formatWeekRangeLabel(range.start, range.end)
      : formatMonthYear(range.start);

  const sessions = await prisma.workoutSession.findMany({
    where: {
      userId: targetUserId,
      performedAt: { gte: range.start, lt: addDaysUtc(range.end, 1) },
      completed: true,
    },
    include: {
      workoutVideo: { select: { category: true, difficultyLevel: true } },
    },
    orderBy: { performedAt: "asc" },
  });

  const formatted = sessions.map(formatSession);
  const daysSet = new Set(formatted.map((s) => s.dateKey));
  const totalMinutes = formatted.reduce((sum, s) => sum + s.durationMinutes, 0);
  const totalCalories = formatted.reduce((sum, s) => sum + s.caloriesBurned, 0);
  const totalExercises = formatted.reduce((sum, s) => sum + s.exercises, 0);

  let upperCount = 0;
  let lowerCount = 0;
  const breakdownMap = new Map();

  for (const s of formatted) {
    if (s.category.toLowerCase().includes("lower")) {
      lowerCount += 1;
    } else {
      upperCount += 1;
    }
    const key = `${s.category}|${s.title}`;
    const existing = breakdownMap.get(key) ?? {
      category: s.category,
      workout: s.title,
      timesDone: 0,
      totalMinutes: 0,
    };
    existing.timesDone += 1;
    existing.totalMinutes += s.durationMinutes;
    breakdownMap.set(key, existing);
  }

  let rows = [];
  if (period === "weekly") {
    const byDay = new Map();
    for (const s of formatted) {
      const list = byDay.get(s.dateKey) ?? [];
      list.push(s);
      byDay.set(s.dateKey, list);
    }
    rows = Array.from(byDay.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([dk, items]) => ({
        period: formatShortDate(dk).replace(/\s\d{4}$/, ""),
        workouts: items.length,
        time: `${items.reduce((sum, i) => sum + i.durationMinutes, 0)} min`,
        calories: `${items.reduce((sum, i) => sum + i.caloriesBurned, 0)} kcal`,
        exercises: items.reduce((sum, i) => sum + i.exercises, 0),
      }));
  } else {
    const byWeek = new Map();
    for (const s of formatted) {
      const dayNum = Number(s.dateKey.split("-")[2]);
      const wk = Math.min(4, Math.ceil(dayNum / 7));
      const list = byWeek.get(wk) ?? [];
      list.push(s);
      byWeek.set(wk, list);
    }
    rows = Array.from(byWeek.entries())
      .sort(([a], [b]) => a - b)
      .map(([wk, items]) => ({
        period: `Week ${wk}`,
        workouts: items.length,
        time: `${items.reduce((sum, i) => sum + i.durationMinutes, 0)} min`,
        calories: `${items.reduce((sum, i) => sum + i.caloriesBurned, 0)} kcal`,
        exercises: items.reduce((sum, i) => sum + i.exercises, 0),
      }));
  }

  const breakdownRows = Array.from(breakdownMap.values()).map((b) => ({
    category: b.category,
    workout: b.workout,
    timesDone: b.timesDone,
    totalTime: `${b.totalMinutes} min`,
  }));

  return {
    period,
    date: anchorKey,
    label,
    totals: {
      days: daysSet.size,
      workouts: formatted.length,
      minutes: totalMinutes,
      calories: totalCalories,
      exercises: totalExercises,
    },
    rows,
    summaryModal: {
      periodLabel: label,
      subtitle: `${daysSet.size} workout day${daysSet.size === 1 ? "" : "s"}, ${formatted.length} video${formatted.length === 1 ? "" : "s"}, ${totalMinutes} min.`,
      upperCount: `${upperCount} video${upperCount === 1 ? "" : "s"}`,
      lowerCount: `${lowerCount} video${lowerCount === 1 ? "" : "s"}`,
      rows: breakdownRows,
    },
  };
}
