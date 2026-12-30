import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildInitialDietLogs,
  createDefaultDayMeals,
  formatDateKey,
} from "../src/data/mockFoods.js";
import {
  buildInitialWorkoutHistory,
  WORKOUT_VIDEOS,
} from "../src/data/mockWorkouts.js";
import {
  computeDayTotals,
  computeMealTotals,
  computePeriodDietSummary,
  formatRemainingLabel,
} from "../src/utils/dietCalculations.js";
import {
  canAccessMeldCalculator,
  getDefaultNutritionTargets,
  getRoleLabel,
  needsInitialRoleSelection,
  ROLES,
} from "../src/utils/roleAccess.js";
import {
  computeWeeklyStreak,
  computeWorkoutPeriodSummary,
  filterWorkouts,
  formatMinutesToDuration,
  getWeekDateKeys,
  isValidExternalVideoUrl,
} from "../src/utils/workoutCalculations.js";

describe("Diet tracker calculations", () => {
  it("computes daily totals matching the reference food log (1635 kcal)", () => {
    const meals = createDefaultDayMeals();
    const breakfast = computeMealTotals(meals.BREAKFAST);
    assert.equal(breakfast.kcal, 310);
    assert.equal(breakfast.protein, 12);
    assert.equal(breakfast.carbs, 54);
    assert.equal(breakfast.fat, 4.9);
    assert.equal(breakfast.salt, 1.5);
    assert.equal(breakfast.fluid, 240);

    const day = computeDayTotals(meals);
    assert.equal(day.kcal, 1635);
    assert.equal(day.protein, 51);
    assert.equal(day.carbs, 254);
    assert.equal(day.fat, 46.9);
    assert.equal(day.salt, 4.9);
    assert.equal(day.fluid, 740);
  });

  it("computes period averages counting logged days only and aggregates food table", () => {
    const ref = new Date(2026, 11, 25);
    const logs = buildInitialDietLogs(ref);
    const weekKeys = getWeekDateKeys(formatDateKey(ref));
    const summary = computePeriodDietSummary(logs, weekKeys);

    assert.ok(summary.loggedDays > 0);
    assert.ok(summary.averages.kcal > 0);
    assert.ok(summary.foodRows.length > 0);
    assert.ok(summary.foodRows[0].total >= summary.foodRows[summary.foodRows.length - 1].total);
  });

  it("formats remaining and upper-limit labels accurately", () => {
    assert.equal(
      formatRemainingLabel(1635, 2200, "kcal"),
      "1635 kcal, 565 kcal left",
    );
    assert.equal(
      formatRemainingLabel(4.9, 5, "g", true),
      "4.9 g, 0.1 g under limit",
    );
  });
});

describe("Workout filtering, streak, and progress calculations", () => {
  it("filters workouts by search, duration, intensity, and post-op stage", () => {
    const easy = filterWorkouts(WORKOUT_VIDEOS, { intensity: "EASY" });
    assert.ok(easy.length > 0);
    assert.ok(easy.every((w) => w.intensity === "EASY"));

    const shortAndEasy = filterWorkouts(WORKOUT_VIDEOS, {
      duration: "<10",
      intensity: "EASY",
      postOpStage: "<1_WEEK",
    });
    assert.ok(shortAndEasy.length > 0);

    const searchRes = filterWorkouts(WORKOUT_VIDEOS, { search: "goblet" });
    assert.equal(searchRes.length, 1);
    assert.equal(searchRes[0].id, "w-lb-dumbbells");
  });

  it("computes weekly streak and period summaries accurately", () => {
    const ref = new Date(2026, 11, 25);
    const history = buildInitialWorkoutHistory(ref);
    const streak = computeWeeklyStreak(history, ref);

    assert.equal(streak.days.length, 7);
    assert.equal(streak.completedCount, 3);
    assert.equal(streak.weeklyMinutes, 100);
    assert.equal(formatMinutesToDuration(100), "1 h 40");

    const weekKeys = getWeekDateKeys(formatDateKey(ref));
    const summary = computeWorkoutPeriodSummary(history, weekKeys, 5);
    assert.equal(summary.sessionsCount, 3);
    assert.equal(summary.goalCompletionPct, 60);
    assert.equal(summary.rows.length, 3);
  });

  it("validates external workout video URLs strictly as http(s)", () => {
    assert.equal(isValidExternalVideoUrl("https://youtube.com/watch?v=abc"), true);
    assert.equal(isValidExternalVideoUrl("http://vimeo.com/12345"), true);
    assert.equal(isValidExternalVideoUrl("javascript:alert(1)"), false);
    assert.equal(isValidExternalVideoUrl("file:///tmp/video.mp4"), false);
    assert.equal(isValidExternalVideoUrl(""), false);
    assert.equal(isValidExternalVideoUrl(null), false);
  });
});

describe("Donor vs Recipient role access rules", () => {
  it("restricts MELD Calculator strictly to RECIPIENT role", () => {
    assert.equal(canAccessMeldCalculator(ROLES.RECIPIENT), true);
    assert.equal(canAccessMeldCalculator(ROLES.DONOR), false);
    assert.equal(canAccessMeldCalculator(null), false);

    assert.equal(getRoleLabel(ROLES.DONOR), "Donor");
    assert.equal(getRoleLabel(ROLES.RECIPIENT), "Recipient");

    const donorTargets = getDefaultNutritionTargets(ROLES.DONOR);
    const recipientTargets = getDefaultNutritionTargets(ROLES.RECIPIENT);
    assert.notEqual(donorTargets.calories, recipientTargets.calories);
  });

  it("derives initial role selection from persisted roleSelectedAt", () => {
    assert.equal(needsInitialRoleSelection(null), false);
    assert.equal(
      needsInitialRoleSelection({ role: ROLES.RECIPIENT, roleSelectedAt: null }),
      true,
    );
    assert.equal(
      needsInitialRoleSelection({ role: ROLES.DONOR, roleSelectedAt: undefined }),
      true,
    );
    assert.equal(
      needsInitialRoleSelection({
        role: ROLES.DONOR,
        roleSelectedAt: "2026-12-29T18:00:00.000Z",
      }),
      false,
    );
    assert.equal(
      needsInitialRoleSelection({ role: "STAFF", roleSelectedAt: null }),
      false,
    );
  });
});
