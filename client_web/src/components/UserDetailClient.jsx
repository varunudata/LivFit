"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { DashboardShell } from "@/components/DashboardShell";
import { FoodEatenModal } from "@/components/FoodEatenModal";
import { PeriodStepper } from "@/components/PeriodStepper";
import { SegmentedTabs } from "@/components/SegmentedTabs";
import { WorkoutSummaryModal } from "@/components/WorkoutSummaryModal";
import { useAppContext } from "@/context/AppContext";
import { formatUserSubtitle } from "@/utils/dashboardUtils";

/**
 * Handles WEB08 (User summary), WEB09–WEB11-1 (Diet daily/weekly/monthly + Food eaten modals),
 * and WEB12–WEB14-1 (Workout daily/weekly/monthly + Workouts done modals).
 */
export function UserDetailClient() {
  const params = useParams();
  const userId = typeof params?.id === "string" ? params.id : "";
  const { users } = useAppContext();

  const user = users.find((u) => u.id === userId) || null;

  const [mainTab, setMainTab] = useState("Summary");
  const [dietPeriodTab, setDietPeriodTab] = useState("Daily");
  const [workoutPeriodTab, setWorkoutPeriodTab] = useState("Daily");

  // Default to latest day / week / first month matching design screenshots
  const [dietDailyIdx, setDietDailyIdx] = useState(1);
  const [dietWeeklyIdx, setDietWeeklyIdx] = useState(1);
  const [dietMonthlyIdx, setDietMonthlyIdx] = useState(0);

  const [workoutDailyIdx, setWorkoutDailyIdx] = useState(1);
  const [workoutWeeklyIdx, setWorkoutWeeklyIdx] = useState(1);
  const [workoutMonthlyIdx, setWorkoutMonthlyIdx] = useState(0);

  const [foodModalData, setFoodModalData] = useState(null);
  const [workoutModalData, setWorkoutModalData] = useState(null);

  const pageTitle =
    mainTab === "Diet"
      ? "Diet history"
      : mainTab === "Workout"
        ? "Workout history"
        : "User summary";

  if (!user) {
    return (
      <DashboardShell title="User summary">
        <Link
          href="/users"
          className="text-sm font-medium text-[#1D4ED8] hover:underline"
        >
          ‹ All users
        </Link>
        <div className="mt-6 rounded-2xl border border-[#E6ECF5] bg-white p-10 text-center">
          <p className="text-base font-bold text-[#0B0F19]">User not found</p>
          <p className="mt-1 text-sm text-[#6B7280]">
            The requested user record does not exist in mock data.
          </p>
        </div>
      </DashboardShell>
    );
  }

  const currentDietDaily = user.diet.daily[dietDailyIdx] || user.diet.daily[0];
  const currentDietWeekly =
    user.diet.weekly[dietWeeklyIdx] || user.diet.weekly[0];
  const currentDietMonthly =
    user.diet.monthly[dietMonthlyIdx] || user.diet.monthly[0];

  const currentWorkoutDaily =
    user.workouts.daily[workoutDailyIdx] || user.workouts.daily[0];
  const currentWorkoutWeekly =
    user.workouts.weekly[workoutWeeklyIdx] || user.workouts.weekly[0];
  const currentWorkoutMonthly =
    user.workouts.monthly[workoutMonthlyIdx] || user.workouts.monthly[0];

  return (
    <DashboardShell title={pageTitle}>
      <div>
        <Link
          href="/users"
          className="inline-flex items-center text-sm font-medium text-[#1D4ED8] hover:underline"
        >
          ‹ All users
        </Link>

        <h2 className="mt-3 text-[18px] font-bold text-[#0B0F19]">
          {formatUserSubtitle(user)}
        </h2>

        <div className="mt-4">
          <SegmentedTabs
            options={["Summary", "Diet", "Workout"]}
            activeValue={mainTab}
            onChange={setMainTab}
            ariaLabel="User detail sections"
          />
        </div>
      </div>

      {/* WEB08 — Summary tab */}
      {mainTab === "Summary" ? (
        <div className="mt-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              { label: "Calories today", value: user.caloriesToday },
              { label: "Protein today", value: user.proteinToday },
              {
                label: "Workouts this week",
                value: `${user.workoutsDone} of ${user.workoutsGoal}`,
              },
              { label: "Days logged", value: user.daysLogged },
            ].map((kpi) => (
              <div
                key={kpi.label}
                className="rounded-2xl border border-[#E6ECF5] bg-white px-5 py-4 shadow-[0_1px_3px_rgba(11,53,117,0.06)]"
              >
                <p className="text-xs font-medium text-[#4B5563]">{kpi.label}</p>
                <p className="mt-1.5 text-[24px] font-bold leading-tight text-[#0B0F19]">
                  {kpi.value}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-5 overflow-hidden rounded-2xl border border-[#E6ECF5] bg-white shadow-[0_1px_3px_rgba(11,53,117,0.06)]">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[420px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E6ECF5] text-[#0B0F19]">
                    <th className="px-5 py-4 font-bold">Latest activity</th>
                    <th className="px-5 py-4 font-bold">When</th>
                  </tr>
                </thead>
                <tbody>
                  {user.latestActivity.map((item) => (
                    <tr
                      key={item.id}
                      className="border-b border-[#EDF1F7] last:border-b-0"
                    >
                      <td className="px-5 py-4 text-[#0B0F19]">
                        {item.activity}
                      </td>
                      <td className="px-5 py-4 text-[#374151]">{item.when}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : null}

      {/* WEB09–WEB11-1 — Diet tab */}
      {mainTab === "Diet" ? (
        <div className="mt-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <SegmentedTabs
              options={["Daily", "Weekly", "Monthly"]}
              activeValue={dietPeriodTab}
              onChange={setDietPeriodTab}
              ariaLabel="Diet history period"
            />

            {dietPeriodTab === "Daily" ? (
              <PeriodStepper
                label={currentDietDaily.label}
                disablePrev={dietDailyIdx <= 0}
                disableNext={dietDailyIdx >= user.diet.daily.length - 1}
                onPrev={() => setDietDailyIdx((i) => Math.max(0, i - 1))}
                onNext={() =>
                  setDietDailyIdx((i) =>
                    Math.min(user.diet.daily.length - 1, i + 1),
                  )
                }
              />
            ) : null}

            {dietPeriodTab === "Weekly" ? (
              <PeriodStepper
                label={currentDietWeekly.label}
                disablePrev={dietWeeklyIdx <= 0}
                disableNext={dietWeeklyIdx >= user.diet.weekly.length - 1}
                onPrev={() => setDietWeeklyIdx((i) => Math.max(0, i - 1))}
                onNext={() =>
                  setDietWeeklyIdx((i) =>
                    Math.min(user.diet.weekly.length - 1, i + 1),
                  )
                }
              />
            ) : null}

            {dietPeriodTab === "Monthly" ? (
              <PeriodStepper
                label={currentDietMonthly.label}
                disablePrev={dietMonthlyIdx <= 0}
                disableNext={dietMonthlyIdx >= user.diet.monthly.length - 1}
                onPrev={() => setDietMonthlyIdx((i) => Math.max(0, i - 1))}
                onNext={() =>
                  setDietMonthlyIdx((i) =>
                    Math.min(user.diet.monthly.length - 1, i + 1),
                  )
                }
              />
            ) : null}
          </div>

          {dietPeriodTab === "Daily" ? (
            <>
              <div className="mt-5 overflow-hidden rounded-2xl border border-[#E6ECF5] bg-white shadow-[0_1px_3px_rgba(11,53,117,0.06)]">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[580px] border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#E6ECF5] text-[#0B0F19]">
                        <th className="px-5 py-4 font-bold">Meal</th>
                        <th className="px-5 py-4 font-bold">Foods</th>
                        <th className="px-5 py-4 font-bold">Calories</th>
                        <th className="px-5 py-4 font-bold">Protein</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentDietDaily.meals.map((row) => (
                        <tr
                          key={row.meal}
                          className="border-b border-[#EDF1F7]"
                        >
                          <td className="px-5 py-3.5 text-[#0B0F19]">
                            {row.meal}
                          </td>
                          <td className="px-5 py-3.5 text-[#0B0F19]">
                            {row.foods}
                          </td>
                          <td className="px-5 py-3.5 text-[#0B0F19]">
                            {row.kcal} kcal
                          </td>
                          <td className="px-5 py-3.5 text-[#0B0F19]">
                            {row.protein} g
                          </td>
                        </tr>
                      ))}
                      <tr className="bg-[#FAFBFD] font-bold">
                        <td className="px-5 py-3.5 text-[#0B0F19]">Total</td>
                        <td className="px-5 py-3.5" />
                        <td className="px-5 py-3.5 text-[#0B0F19]">
                          {currentDietDaily.totalKcal} kcal
                        </td>
                        <td className="px-5 py-3.5 text-[#0B0F19]">
                          {currentDietDaily.totalProtein} g
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  { label: "Carbs", value: `${currentDietDaily.carbs} g` },
                  { label: "Fat", value: `${currentDietDaily.fat} g` },
                  { label: "Salt", value: `${currentDietDaily.salt} g` },
                  { label: "Fluid", value: `${currentDietDaily.fluid} ml` },
                ].map((macro) => (
                  <div
                    key={macro.label}
                    className="rounded-2xl border border-[#E6ECF5] bg-white px-5 py-4 shadow-[0_1px_3px_rgba(11,53,117,0.06)]"
                  >
                    <p className="text-xs font-medium text-[#4B5563]">
                      {macro.label}
                    </p>
                    <p className="mt-1 text-[24px] font-bold text-[#0B0F19]">
                      {macro.value}
                    </p>
                  </div>
                ))}
              </div>
            </>
          ) : null}

          {dietPeriodTab === "Weekly" ? (
            <>
              <div className="mt-4">
                <button
                  type="button"
                  onClick={() => setFoodModalData(currentDietWeekly.modal)}
                  className="cursor-pointer rounded-lg bg-[#0B3575] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#082A5E]"
                >
                  View all food eaten this week
                </button>
              </div>

              <div className="mt-5 overflow-hidden rounded-2xl border border-[#E6ECF5] bg-white shadow-[0_1px_3px_rgba(11,53,117,0.06)]">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[680px] border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#E6ECF5] text-[#0B0F19]">
                        <th className="px-5 py-4 font-bold">Period</th>
                        <th className="px-5 py-4 font-bold">Avg kcal</th>
                        <th className="px-5 py-4 font-bold">Protein</th>
                        <th className="px-5 py-4 font-bold">Carbs</th>
                        <th className="px-5 py-4 font-bold">Fat</th>
                        <th className="px-5 py-4 font-bold">Salt</th>
                        <th className="px-5 py-4 font-bold">Fluid</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentDietWeekly.rows.map((row) => (
                        <tr
                          key={row.period}
                          className="border-b border-[#EDF1F7] last:border-b-0"
                        >
                          <td className="px-5 py-3.5 text-[#0B0F19]">
                            {row.period}
                          </td>
                          <td className="px-5 py-3.5 text-[#0B0F19]">
                            {row.avgKcal}
                          </td>
                          <td className="px-5 py-3.5 text-[#0B0F19]">
                            {row.protein}
                          </td>
                          <td className="px-5 py-3.5 text-[#0B0F19]">
                            {row.carbs}
                          </td>
                          <td className="px-5 py-3.5 text-[#0B0F19]">
                            {row.fat}
                          </td>
                          <td className="px-5 py-3.5 text-[#0B0F19]">
                            {row.salt}
                          </td>
                          <td className="px-5 py-3.5 text-[#0B0F19]">
                            {row.fluid}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          ) : null}

          {dietPeriodTab === "Monthly" ? (
            <>
              <div className="mt-4">
                <button
                  type="button"
                  onClick={() => setFoodModalData(currentDietMonthly.modal)}
                  className="cursor-pointer rounded-lg bg-[#0B3575] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#082A5E]"
                >
                  View all food eaten this month
                </button>
              </div>

              <div className="mt-5 overflow-hidden rounded-2xl border border-[#E6ECF5] bg-white shadow-[0_1px_3px_rgba(11,53,117,0.06)]">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[680px] border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#E6ECF5] text-[#0B0F19]">
                        <th className="px-5 py-4 font-bold">Period</th>
                        <th className="px-5 py-4 font-bold">Avg kcal</th>
                        <th className="px-5 py-4 font-bold">Protein</th>
                        <th className="px-5 py-4 font-bold">Carbs</th>
                        <th className="px-5 py-4 font-bold">Fat</th>
                        <th className="px-5 py-4 font-bold">Salt</th>
                        <th className="px-5 py-4 font-bold">Fluid</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentDietMonthly.rows.map((row) => (
                        <tr
                          key={row.period}
                          className="border-b border-[#EDF1F7] last:border-b-0"
                        >
                          <td className="px-5 py-3.5 text-[#0B0F19]">
                            {row.period}
                          </td>
                          <td className="px-5 py-3.5 text-[#0B0F19]">
                            {row.avgKcal}
                          </td>
                          <td className="px-5 py-3.5 text-[#0B0F19]">
                            {row.protein}
                          </td>
                          <td className="px-5 py-3.5 text-[#0B0F19]">
                            {row.carbs}
                          </td>
                          <td className="px-5 py-3.5 text-[#0B0F19]">
                            {row.fat}
                          </td>
                          <td className="px-5 py-3.5 text-[#0B0F19]">
                            {row.salt}
                          </td>
                          <td className="px-5 py-3.5 text-[#0B0F19]">
                            {row.fluid}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          ) : null}
        </div>
      ) : null}

      {/* WEB12–WEB14-1 — Workout tab */}
      {mainTab === "Workout" ? (
        <div className="mt-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <SegmentedTabs
              options={["Daily", "Weekly", "Monthly"]}
              activeValue={workoutPeriodTab}
              onChange={setWorkoutPeriodTab}
              ariaLabel="Workout history period"
            />

            {workoutPeriodTab === "Daily" ? (
              <PeriodStepper
                label={currentWorkoutDaily.label}
                disablePrev={workoutDailyIdx <= 0}
                disableNext={workoutDailyIdx >= user.workouts.daily.length - 1}
                onPrev={() => setWorkoutDailyIdx((i) => Math.max(0, i - 1))}
                onNext={() =>
                  setWorkoutDailyIdx((i) =>
                    Math.min(user.workouts.daily.length - 1, i + 1),
                  )
                }
              />
            ) : null}

            {workoutPeriodTab === "Weekly" ? (
              <PeriodStepper
                label={currentWorkoutWeekly.label}
                disablePrev={workoutWeeklyIdx <= 0}
                disableNext={
                  workoutWeeklyIdx >= user.workouts.weekly.length - 1
                }
                onPrev={() => setWorkoutWeeklyIdx((i) => Math.max(0, i - 1))}
                onNext={() =>
                  setWorkoutWeeklyIdx((i) =>
                    Math.min(user.workouts.weekly.length - 1, i + 1),
                  )
                }
              />
            ) : null}

            {workoutPeriodTab === "Monthly" ? (
              <PeriodStepper
                label={currentWorkoutMonthly.label}
                disablePrev={workoutMonthlyIdx <= 0}
                disableNext={
                  workoutMonthlyIdx >= user.workouts.monthly.length - 1
                }
                onPrev={() => setWorkoutMonthlyIdx((i) => Math.max(0, i - 1))}
                onNext={() =>
                  setWorkoutMonthlyIdx((i) =>
                    Math.min(user.workouts.monthly.length - 1, i + 1),
                  )
                }
              />
            ) : null}
          </div>

          {workoutPeriodTab === "Daily" ? (
            <div className="mt-5 overflow-hidden rounded-2xl border border-[#E6ECF5] bg-white shadow-[0_1px_3px_rgba(11,53,117,0.06)]">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[480px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E6ECF5] text-[#0B0F19]">
                      <th className="px-5 py-4 font-bold">Video</th>
                      <th className="px-5 py-4 font-bold">Intensity</th>
                      <th className="px-5 py-4 font-bold">Time</th>
                      <th className="px-5 py-4 font-bold">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentWorkoutDaily.rows.length === 0 ? (
                      <tr>
                        <td
                          colSpan={4}
                          className="px-5 py-10 text-center text-sm text-[#6B7280]"
                        >
                          No workouts logged on {currentWorkoutDaily.label}.
                        </td>
                      </tr>
                    ) : (
                      currentWorkoutDaily.rows.map((row) => (
                        <tr
                          key={row.video}
                          className="border-b border-[#EDF1F7] last:border-b-0"
                        >
                          <td className="px-5 py-3.5 text-[#0B0F19]">
                            {row.video}
                          </td>
                          <td className="px-5 py-3.5 text-[#0B0F19]">
                            {row.intensity}
                          </td>
                          <td className="px-5 py-3.5 text-[#0B0F19]">
                            {row.time}
                          </td>
                          <td className="px-5 py-3.5 text-[#0B0F19]">
                            {row.status}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          ) : null}

          {workoutPeriodTab === "Weekly" ? (
            <>
              <div className="mt-4">
                <button
                  type="button"
                  onClick={() =>
                    setWorkoutModalData(currentWorkoutWeekly.modal)
                  }
                  className="cursor-pointer rounded-lg bg-[#0B3575] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#082A5E]"
                >
                  View workout summary for this week
                </button>
              </div>

              <div className="mt-5 overflow-hidden rounded-2xl border border-[#E6ECF5] bg-white shadow-[0_1px_3px_rgba(11,53,117,0.06)]">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[560px] border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#E6ECF5] text-[#0B0F19]">
                        <th className="px-5 py-4 font-bold">Period</th>
                        <th className="px-5 py-4 font-bold">Workouts</th>
                        <th className="px-5 py-4 font-bold">Time</th>
                        <th className="px-5 py-4 font-bold">Calories (est.)</th>
                        <th className="px-5 py-4 font-bold">Exercises</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentWorkoutWeekly.rows.length === 0 ? (
                        <tr>
                          <td
                            colSpan={5}
                            className="px-5 py-10 text-center text-sm text-[#6B7280]"
                          >
                            No workouts recorded for {currentWorkoutWeekly.label}.
                          </td>
                        </tr>
                      ) : (
                        currentWorkoutWeekly.rows.map((row) => (
                          <tr
                            key={row.period}
                            className="border-b border-[#EDF1F7] last:border-b-0"
                          >
                            <td className="px-5 py-3.5 text-[#0B0F19]">
                              {row.period}
                            </td>
                            <td className="px-5 py-3.5 text-[#0B0F19]">
                              {row.workouts}
                            </td>
                            <td className="px-5 py-3.5 text-[#0B0F19]">
                              {row.time}
                            </td>
                            <td className="px-5 py-3.5 text-[#0B0F19]">
                              {row.calories}
                            </td>
                            <td className="px-5 py-3.5 text-[#0B0F19]">
                              {row.exercises}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          ) : null}

          {workoutPeriodTab === "Monthly" ? (
            <>
              <div className="mt-4">
                <button
                  type="button"
                  onClick={() =>
                    setWorkoutModalData(currentWorkoutMonthly.modal)
                  }
                  className="cursor-pointer rounded-lg bg-[#0B3575] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#082A5E]"
                >
                  View workout summary for this month
                </button>
              </div>

              <div className="mt-5 overflow-hidden rounded-2xl border border-[#E6ECF5] bg-white shadow-[0_1px_3px_rgba(11,53,117,0.06)]">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[560px] border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#E6ECF5] text-[#0B0F19]">
                        <th className="px-5 py-4 font-bold">Period</th>
                        <th className="px-5 py-4 font-bold">Workouts</th>
                        <th className="px-5 py-4 font-bold">Time</th>
                        <th className="px-5 py-4 font-bold">Calories (est.)</th>
                        <th className="px-5 py-4 font-bold">Exercises</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentWorkoutMonthly.rows.length === 0 ? (
                        <tr>
                          <td
                            colSpan={5}
                            className="px-5 py-10 text-center text-sm text-[#6B7280]"
                          >
                            No workouts recorded for{" "}
                            {currentWorkoutMonthly.label}.
                          </td>
                        </tr>
                      ) : (
                        currentWorkoutMonthly.rows.map((row) => (
                          <tr
                            key={row.period}
                            className="border-b border-[#EDF1F7] last:border-b-0"
                          >
                            <td className="px-5 py-3.5 text-[#0B0F19]">
                              {row.period}
                            </td>
                            <td className="px-5 py-3.5 text-[#0B0F19]">
                              {row.workouts}
                            </td>
                            <td className="px-5 py-3.5 text-[#0B0F19]">
                              {row.time}
                            </td>
                            <td className="px-5 py-3.5 text-[#0B0F19]">
                              {row.calories}
                            </td>
                            <td className="px-5 py-3.5 text-[#0B0F19]">
                              {row.exercises}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          ) : null}
        </div>
      ) : null}

      <FoodEatenModal
        open={Boolean(foodModalData)}
        data={foodModalData}
        onClose={() => setFoodModalData(null)}
      />

      <WorkoutSummaryModal
        open={Boolean(workoutModalData)}
        data={workoutModalData}
        onClose={() => setWorkoutModalData(null)}
      />
    </DashboardShell>
  );
}
