import { FOOD_BY_ID, MEAL_SLOTS } from "../data/mockFoods.js";

function round1(value) {
  return Math.round(value * 10) / 10;
}

export function computeMealTotals(items = []) {
  const totals = {
    kcal: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
    salt: 0,
    fluid: 0,
  };

  for (const item of items) {
    const food = FOOD_BY_ID[item.foodId];
    if (!food || item.quantity <= 0) continue;
    totals.kcal += food.kcal * item.quantity;
    totals.protein += food.protein * item.quantity;
    totals.carbs += food.carbs * item.quantity;
    totals.fat += food.fat * item.quantity;
    totals.salt += food.salt * item.quantity;
    totals.fluid += food.fluid * item.quantity;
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

export function computeDayTotals(dayMeals = {}) {
  const totals = {
    kcal: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
    salt: 0,
    fluid: 0,
  };

  for (const slot of MEAL_SLOTS) {
    const slotTotals = computeMealTotals(dayMeals[slot.key] || []);
    totals.kcal += slotTotals.kcal;
    totals.protein += slotTotals.protein;
    totals.carbs += slotTotals.carbs;
    totals.fat += slotTotals.fat;
    totals.salt += slotTotals.salt;
    totals.fluid += slotTotals.fluid;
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

export function hasAnyLoggedFood(dayMeals = {}) {
  return MEAL_SLOTS.some((slot) =>
    (dayMeals[slot.key] || []).some((item) => item.quantity > 0),
  );
}

/**
 * Computes average daily nutrients (counting logged days only) and
 * aggregated food frequency rows for a list of date keys (weekly or monthly).
 */
export function computePeriodDietSummary(dietLogsByDate, dateKeys) {
  let loggedDays = 0;
  const sum = { kcal: 0, protein: 0, carbs: 0, fat: 0, salt: 0, fluid: 0 };
  const foodStats = new Map();

  for (const dateKey of dateKeys) {
    const dayMeals = dietLogsByDate[dateKey];
    if (!dayMeals || !hasAnyLoggedFood(dayMeals)) continue;

    loggedDays += 1;
    const dayTotals = computeDayTotals(dayMeals);
    sum.kcal += dayTotals.kcal;
    sum.protein += dayTotals.protein;
    sum.carbs += dayTotals.carbs;
    sum.fat += dayTotals.fat;
    sum.salt += dayTotals.salt;
    sum.fluid += dayTotals.fluid;

    const seenFoodToday = new Set();
    for (const slot of MEAL_SLOTS) {
      for (const item of dayMeals[slot.key] || []) {
        if (item.quantity <= 0) continue;
        const food = FOOD_BY_ID[item.foodId];
        if (!food) continue;

        const existing = foodStats.get(food.id) || {
          id: food.id,
          label: food.tableLabel || food.name,
          days: 0,
          total: 0,
        };
        existing.total += item.quantity;
        if (!seenFoodToday.has(food.id)) {
          existing.days += 1;
          seenFoodToday.add(food.id);
        }
        foodStats.set(food.id, existing);
      }
    }
  }

  const averages =
    loggedDays === 0
      ? { kcal: 0, protein: 0, carbs: 0, fat: 0, salt: 0, fluid: 0 }
      : {
          kcal: Math.round(sum.kcal / loggedDays),
          protein: round1(sum.protein / loggedDays),
          carbs: round1(sum.carbs / loggedDays),
          fat: round1(sum.fat / loggedDays),
          salt: round1(sum.salt / loggedDays),
          fluid: Math.round(sum.fluid / loggedDays),
        };

  const foodRows = Array.from(foodStats.values()).sort((a, b) => b.total - a.total);

  return {
    loggedDays,
    averages,
    foodRows,
  };
}

export function formatRemainingLabel(taken, target, unit, isUpperLimit = false) {
  const diff = round1(target - taken);
  if (isUpperLimit) {
    if (diff >= 0) {
      return `${taken} ${unit}, ${diff} ${unit} under limit`;
    }
    return `${taken} ${unit}, ${Math.abs(diff)} ${unit} over limit`;
  }
  if (diff >= 0) {
    return `${taken} ${unit}, ${diff} ${unit} left`;
  }
  return `${taken} ${unit}, ${Math.abs(diff)} ${unit} over target`;
}
