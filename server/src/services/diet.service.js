import { prisma } from "../lib/prisma.js";
import { assertCanAccessPatient } from "../utils/access.js";
import {
  formatMonthYear,
  formatShortDate,
  formatWeekRangeLabel,
  getMonthRangeUtc,
  getWeekRangeUtc,
  parseDateKeyUtc,
  round1,
  toDateKey,
  toNumber,
} from "../utils/dates.js";

const MEAL_ORDER = [
  { key: "BREAKFAST", label: "Breakfast" },
  { key: "MORNING_SNACK", label: "Morning snack" },
  { key: "LUNCH", label: "Lunch" },
  { key: "EVENING_SNACK", label: "Evening snack" },
  { key: "DINNER", label: "Dinner" },
];

function serializeItem(item) {
  return {
    id: item.id,
    foodItemId: item.foodItemId ?? null,
    name: item.customName || item.foodItem?.name || "Food item",
    quantity: toNumber(item.quantity, 1),
    unit: item.unit || item.foodItem?.servingUnit || "serving",
    kcal: round1(toNumber(item.calories)),
    protein: round1(toNumber(item.proteinGrams)),
    carbs: round1(toNumber(item.carbsGrams)),
    fat: round1(toNumber(item.fatGrams)),
    salt: round1(toNumber(item.saltGrams)),
    fluid: Math.round(toNumber(item.fluidMl)),
  };
}

function aggregateItems(items) {
  const totals = { kcal: 0, protein: 0, carbs: 0, fat: 0, salt: 0, fluid: 0 };
  for (const item of items) {
    totals.kcal += toNumber(item.calories);
    totals.protein += toNumber(item.proteinGrams);
    totals.carbs += toNumber(item.carbsGrams);
    totals.fat += toNumber(item.fatGrams);
    totals.salt += toNumber(item.saltGrams);
    totals.fluid += toNumber(item.fluidMl);
  }
  return {
    kcal: Math.round(totals.kcal),
    protein: round1(totals.protein),
    carbs: round1(totals.carbs),
    fat: round1(totals.fat),
    salt: round1(totals.salt),
    fluid: Math.round(totals.fluid),
  };
}

export async function listDietLogs(query, requester) {
  const targetUserId = query.userId || requester.id;
  await assertCanAccessPatient(requester, targetUserId);

  const dateFilter = {};
  if (query.date) {
    dateFilter.loggedDate = parseDateKeyUtc(query.date);
  } else if (query.from || query.to) {
    dateFilter.loggedDate = {
      ...(query.from ? { gte: parseDateKeyUtc(query.from) } : {}),
      ...(query.to ? { lte: parseDateKeyUtc(query.to) } : {}),
    };
  }

  const logs = await prisma.dietLog.findMany({
    where: {
      userId: targetUserId,
      ...dateFilter,
    },
    include: {
      items: {
        include: { foodItem: { select: { id: true, name: true, servingUnit: true } } },
        orderBy: { createdAt: "asc" },
      },
    },
    orderBy: [{ loggedDate: "desc" }, { mealType: "asc" }],
  });

  return logs.map((log) => ({
    id: log.id,
    userId: log.userId,
    date: toDateKey(log.loggedDate),
    mealType: log.mealType,
    notes: log.notes ?? null,
    items: log.items.map(serializeItem),
  }));
}

export async function replaceDietDay(dateKey, mealsInput, requester) {
  const loggedDate = parseDateKeyUtc(dateKey);

  // Preload referenced FoodItems so nutritional macros are authoritatively computed
  const foodIds = new Set();
  for (const meal of mealsInput) {
    for (const item of meal.items) {
      if (item.foodItemId) foodIds.add(item.foodItemId);
    }
  }

  const foods =
    foodIds.size > 0
      ? await prisma.foodItem.findMany({
          where: { id: { in: Array.from(foodIds) } },
        })
      : [];
  const foodById = new Map(foods.map((f) => [f.id, f]));

  const saved = await prisma.$transaction(async (tx) => {
    await tx.dietLog.deleteMany({
      where: { userId: requester.id, loggedDate },
    });

    const createdLogs = [];
    for (const meal of mealsInput) {
      if (!meal.items || meal.items.length === 0) continue;

      const normalizedItems = meal.items.map((item) => {
        const refFood = item.foodItemId ? foodById.get(item.foodItemId) : null;
        const qty = toNumber(item.quantity, 1);

        if (refFood) {
          return {
            foodItemId: refFood.id,
            customName: item.customName || refFood.name,
            quantity: qty,
            unit: item.unit || refFood.servingUnit || "serving",
            calories: toNumber(refFood.calories) * qty,
            proteinGrams: toNumber(refFood.proteinGrams) * qty,
            carbsGrams: toNumber(refFood.carbsGrams) * qty,
            fatGrams: toNumber(refFood.fatGrams) * qty,
            saltGrams: toNumber(refFood.saltGrams) * qty,
            fluidMl: toNumber(refFood.fluidMl) * qty,
          };
        }

        return {
          foodItemId: null,
          customName: item.customName || "Custom food",
          quantity: qty,
          unit: item.unit || "serving",
          calories: toNumber(item.calories) * qty,
          proteinGrams: toNumber(item.proteinGrams) * qty,
          carbsGrams: toNumber(item.carbsGrams) * qty,
          fatGrams: toNumber(item.fatGrams) * qty,
          saltGrams: toNumber(item.saltGrams) * qty,
          fluidMl: toNumber(item.fluidMl) * qty,
        };
      });

      const log = await tx.dietLog.create({
        data: {
          userId: requester.id,
          loggedDate,
          mealType: meal.mealType,
          notes: meal.notes ?? null,
          items: { create: normalizedItems },
        },
        include: {
          items: {
            include: { foodItem: { select: { id: true, name: true, servingUnit: true } } },
          },
        },
      });
      createdLogs.push(log);
    }

    return createdLogs;
  });

  return {
    date: dateKey,
    logs: saved.map((log) => ({
      id: log.id,
      userId: log.userId,
      date: toDateKey(log.loggedDate),
      mealType: log.mealType,
      items: log.items.map(serializeItem),
    })),
  };
}

export async function getDietSummary(query, requester) {
  const targetUserId = query.userId || requester.id;
  await assertCanAccessPatient(requester, targetUserId);

  const period = query.period || "daily";
  const anchorKey = query.date || toDateKey(new Date());

  if (period === "daily") {
    const targetDate = parseDateKeyUtc(anchorKey);
    const logs = await prisma.dietLog.findMany({
      where: { userId: targetUserId, loggedDate: targetDate },
      include: {
        items: {
          include: { foodItem: { select: { id: true, name: true, servingUnit: true } } },
          orderBy: { createdAt: "asc" },
        },
      },
    });

    const itemsBySlot = new Map();
    const allItems = [];
    for (const log of logs) {
      const slotKey = log.mealType === "SNACK" ? "EVENING_SNACK" : log.mealType;
      const list = itemsBySlot.get(slotKey) ?? [];
      list.push(...log.items);
      itemsBySlot.set(slotKey, list);
      allItems.push(...log.items);
    }

    const meals = MEAL_ORDER.map((slot) => {
      const slotItems = itemsBySlot.get(slot.key) ?? [];
      const totals = aggregateItems(slotItems);
      return {
        mealType: slot.key,
        meal: slot.label,
        foods: slotItems
          .map((i) => `${i.customName || i.foodItem?.name || "Food"} × ${toNumber(i.quantity, 1)}`)
          .join(", "),
        items: slotItems.map(serializeItem),
        ...totals,
      };
    });

    const totals = aggregateItems(allItems);
    return {
      period: "daily",
      date: anchorKey,
      label: formatShortDate(anchorKey),
      meals,
      totals,
    };
  }

  const range =
    period === "weekly" ? getWeekRangeUtc(anchorKey) : getMonthRangeUtc(anchorKey);
  const label =
    period === "weekly"
      ? formatWeekRangeLabel(range.start, range.end)
      : formatMonthYear(range.start);

  const logs = await prisma.dietLog.findMany({
    where: {
      userId: targetUserId,
      loggedDate: { gte: range.start, lte: range.end },
    },
    include: {
      items: {
        include: { foodItem: { select: { id: true, name: true, servingUnit: true } } },
      },
    },
    orderBy: { loggedDate: "asc" },
  });

  const byDate = new Map();
  const foodBreakdownMap = new Map();
  let waterMl = 0;
  let totalFluidMl = 0;

  for (const log of logs) {
    const dk = toDateKey(log.loggedDate);
    const list = byDate.get(dk) ?? [];
    list.push(...log.items);
    byDate.set(dk, list);

    for (const item of log.items) {
      const foodName = item.customName || item.foodItem?.name || "Food item";
      const unit = item.unit || item.foodItem?.servingUnit || "serving";
      const qty = toNumber(item.quantity, 1);
      const fluid = toNumber(item.fluidMl);
      totalFluidMl += fluid;
      if (foodName.toLowerCase().includes("water")) {
        waterMl += fluid;
      }

      const key = `${foodName}|${unit}`;
      const existing = foodBreakdownMap.get(key) ?? {
        food: foodName,
        unit,
        total: 0,
        daysSet: new Set(),
      };
      existing.total += qty;
      existing.daysSet.add(dk);
      foodBreakdownMap.set(key, existing);
    }
  }

  const loggedDays = byDate.size;
  const allItems = logs.flatMap((l) => l.items);
  const sumTotals = aggregateItems(allItems);
  const averages =
    loggedDays > 0
      ? {
          kcal: Math.round(sumTotals.kcal / loggedDays),
          protein: round1(sumTotals.protein / loggedDays),
          carbs: round1(sumTotals.carbs / loggedDays),
          fat: round1(sumTotals.fat / loggedDays),
          salt: round1(sumTotals.salt / loggedDays),
          fluid: Math.round(sumTotals.fluid / loggedDays),
        }
      : { kcal: 0, protein: 0, carbs: 0, fat: 0, salt: 0, fluid: 0 };

  let rows = [];
  if (period === "weekly") {
    rows = Array.from(byDate.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([dk, items]) => {
        const t = aggregateItems(items);
        return {
          period: formatShortDate(dk).replace(/\s\d{4}$/, ""),
          dateKey: dk,
          avgKcal: t.kcal,
          protein: `${t.protein} g`,
          carbs: `${t.carbs} g`,
          fat: `${t.fat} g`,
          salt: `${t.salt} g`,
          fluid: `${round1(t.fluid / 1000)} L`,
        };
      });
  } else {
    const byWeekBucket = new Map();
    for (const [dk, items] of byDate.entries()) {
      const dayNum = Number(dk.split("-")[2]);
      const weekNum = Math.min(4, Math.ceil(dayNum / 7));
      const b = byWeekBucket.get(weekNum) ?? { days: new Set(), items: [] };
      b.days.add(dk);
      b.items.push(...items);
      byWeekBucket.set(weekNum, b);
    }
    rows = Array.from(byWeekBucket.entries())
      .sort(([a], [b]) => a - b)
      .map(([wk, b]) => {
        const t = aggregateItems(b.items);
        const dCount = b.days.size || 1;
        return {
          period: `Week ${wk}`,
          avgKcal: Math.round(t.kcal / dCount),
          protein: `${round1(t.protein / dCount)} g`,
          carbs: `${round1(t.carbs / dCount)} g`,
          fat: `${round1(t.fat / dCount)} g`,
          salt: `${round1(t.salt / dCount)} g`,
          fluid: `${round1(t.fluid / dCount / 1000)} L`,
        };
      });
  }

  const foodRows = Array.from(foodBreakdownMap.values())
    .map((entry) => ({
      food: entry.food,
      label: entry.food,
      unit: entry.unit,
      total: round1(entry.total),
      days: entry.daysSet.size,
    }))
    .sort((a, b) => b.total - a.total);

  return {
    period,
    date: anchorKey,
    label,
    loggedDays,
    totals: sumTotals,
    averages,
    rows,
    foodBreakdown: {
      periodLabel: label,
      waterL: `${round1(waterMl / 1000)} L`,
      totalFluidsL: `${round1(totalFluidMl / 1000)} L`,
      differentFoods: foodRows.length,
      rows: foodRows,
    },
  };
}
