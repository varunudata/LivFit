"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/DashboardShell";
import { FoodEatenModal } from "@/components/FoodEatenModal";
import { LoadingButton, LoadingLink, Spinner } from "@/components/LoadingButton";
import { PeriodStepper } from "@/components/PeriodStepper";
import { SegmentedTabs } from "@/components/SegmentedTabs";
import { WorkoutSummaryModal } from "@/components/WorkoutSummaryModal";
import { useAppContext } from "@/context/AppContext";
import { extractApiErrorMessage } from "@/lib/api";
import { careService } from "@/services/care.service";
import { formatUserSubtitle } from "@/utils/dashboardUtils";

function shiftDateKey(dateKey, deltaDays) {
  const [y, m, d] = dateKey.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, "0")}-${String(dt.getUTCDate()).padStart(2, "0")}`;
}

function shiftMonthKey(dateKey, deltaMonths) {
  const [y, m] = dateKey.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1 + deltaMonths, 1));
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, "0")}-01`;
}

function todayDateKey() {
  const now = new Date();
  return `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, "0")}-${String(now.getUTCDate()).padStart(2, "0")}`;
}

/**
 * Handles WEB08–WEB14-1 wired to real backend APIs:
 * GET /api/users/:id, GET /api/diet/summary, GET /api/workouts/summary.
 */
export function UserDetailClient() {
  const params = useParams();
  const userId = typeof params?.id === "string" ? params.id : "";
  const { isAuthenticated, dailyTargets } = useAppContext();

  const [userDetail, setUserDetail] = useState(null);
  const [userLoading, setUserLoading] = useState(true);
  const [userError, setUserError] = useState("");

  const [mainTab, setMainTab] = useState("Summary");
  const [dietPeriodTab, setDietPeriodTab] = useState("Daily");
  const [workoutPeriodTab, setWorkoutPeriodTab] = useState("Daily");

  const [dietDateKey, setDietDateKey] = useState(todayDateKey);
  const [workoutDateKey, setWorkoutDateKey] = useState(todayDateKey);

  const [dietSummary, setDietSummary] = useState(null);
  const [workoutSummary, setWorkoutSummary] = useState(null);
  const [tabLoading, setTabLoading] = useState(false);
  const [dietStepDir, setDietStepDir] = useState(null);
  const [workoutStepDir, setWorkoutStepDir] = useState(null);

  const [foodModalData, setFoodModalData] = useState(null);
  const [workoutModalData, setWorkoutModalData] = useState(null);

  useEffect(() => {
    if (!isAuthenticated || !userId) return undefined;
    let active = true;
    (async () => {
      setUserLoading(true);
      setUserError("");
      try {
        const u = await careService.getUserById(userId);
        if (!active) return;
        setUserDetail({
          id: u.id,
          name:
            u.profile?.displayName ||
            `${u.profile?.firstName || ""} ${u.profile?.lastName || ""}`.trim() ||
            u.email,
          type: u.role === "DONOR" ? "Donor" : "Recipient",
          role: u.role,
          weekSinceSurgery: u.profile?.surgeryWeek ?? 0,
          meldAtSetup:
            u.role === "RECIPIENT" ? (u.profile?.meldAtSetup ?? null) : null,
          summary: u.summary || {
            caloriesToday: 0,
            proteinToday: 0,
            workoutsDone: 0,
            workoutsGoal: 5,
            daysLogged: 0,
            latestActivity: [],
          },
        });
      } catch (err) {
        if (active) {
          setUserError(extractApiErrorMessage(err, "Unable to load user profile."));
        }
      } finally {
        if (active) setUserLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [isAuthenticated, userId]);

  useEffect(() => {
    if (!isAuthenticated || !userId || mainTab !== "Diet") return undefined;
    let active = true;
    (async () => {
      setTabLoading(true);
      try {
        const data = await careService.getDietSummary({
          userId,
          period: dietPeriodTab.toLowerCase(),
          date: dietDateKey,
        });
        if (active) setDietSummary(data);
      } catch {
        if (active) setDietSummary(null);
      } finally {
        if (active) {
          setTabLoading(false);
          setDietStepDir(null);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [isAuthenticated, userId, mainTab, dietPeriodTab, dietDateKey]);

  useEffect(() => {
    if (!isAuthenticated || !userId || mainTab !== "Workout") return undefined;
    let active = true;
    (async () => {
      setTabLoading(true);
      try {
        const data = await careService.getWorkoutSummary({
          userId,
          period: workoutPeriodTab.toLowerCase(),
          date: workoutDateKey,
        });
        if (active) setWorkoutSummary(data);
      } catch {
        if (active) setWorkoutSummary(null);
      } finally {
        if (active) {
          setTabLoading(false);
          setWorkoutStepDir(null);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [isAuthenticated, userId, mainTab, workoutPeriodTab, workoutDateKey]);

  const pageTitle =
    mainTab === "Diet"
      ? "Diet history"
      : mainTab === "Workout"
        ? "Workout history"
        : "User summary";

  if (userLoading) {
    return (
      <DashboardShell title="User summary">
        <div className="flex items-center gap-2.5 py-10 text-sm text-[#4B5563]">
          <Spinner size="sm" className="text-[#0B3575]" />
          <span>Loading user profile...</span>
        </div>
      </DashboardShell>
    );
  }

  if (userError || !userDetail) {
    return (
      <DashboardShell title="User summary">
        <LoadingLink
          href="/users"
          className="text-sm font-medium text-[#1D4ED8] hover:underline"
        >
          ‹ All users
        </LoadingLink>
        <div className="mt-6 rounded-2xl border border-[#E6ECF5] bg-white p-10 text-center">
          <p className="text-base font-bold text-[#0B0F19]">
            {userError || "User not found"}
          </p>
        </div>
      </DashboardShell>
    );
  }

  const calTarget = dailyTargets?.calories || 2200;
  const protTarget = dailyTargets?.protein || 90;

  return (
    <DashboardShell title={pageTitle}>
      <div>
        <LoadingLink
          href="/users"
          className="inline-flex items-center text-sm font-medium text-[#1D4ED8] hover:underline"
        >
          ‹ All users
        </LoadingLink>

        <h2 className="mt-3 text-[18px] font-bold text-[#0B0F19]">
          {formatUserSubtitle(userDetail)}
        </h2>

        <div className="mt-4">
          <SegmentedTabs
            options={["Summary", "Diet", "Workout"]}
            activeValue={mainTab}
            onChange={setMainTab}
            loading={mainTab !== "Summary" && tabLoading}
            ariaLabel="User detail sections"
          />
        </div>
      </div>

      {/* WEB08 — Summary tab */}
      {mainTab === "Summary" ? (
        <div className="mt-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                label: "Calories today",
                value: `${userDetail.summary.caloriesToday} / ${calTarget}`,
              },
              {
                label: "Protein today",
                value: `${userDetail.summary.proteinToday} / ${protTarget} g`,
              },
              {
                label: "Workouts this week",
                value: `${userDetail.summary.workoutsDone} of ${userDetail.summary.workoutsGoal}`,
              },
              {
                label: "Days logged",
                value: `${userDetail.summary.daysLogged} of 30`,
              },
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
                  {userDetail.summary.latestActivity.length === 0 ? (
                    <tr>
                      <td
                        colSpan={2}
                        className="px-5 py-8 text-center text-sm text-[#6B7280]"
                      >
                        No activity recorded yet.
                      </td>
                    </tr>
                  ) : (
                    userDetail.summary.latestActivity.map((item) => (
                      <tr
                        key={item.id}
                        className="border-b border-[#EDF1F7] last:border-b-0"
                      >
                        <td className="px-5 py-4 text-[#0B0F19]">
                          {item.activity}
                        </td>
                        <td className="px-5 py-4 text-[#374151]">{item.when}</td>
                      </tr>
                    ))
                  )}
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
              loading={tabLoading}
              ariaLabel="Diet history period"
            />

            <PeriodStepper
              label={dietSummary?.label || dietDateKey}
              loading={tabLoading}
              loadingDirection={dietStepDir}
              onPrev={() => {
                setDietStepDir("prev");
                setDietDateKey((prev) =>
                  dietPeriodTab === "Monthly"
                    ? shiftMonthKey(prev, -1)
                    : dietPeriodTab === "Weekly"
                      ? shiftDateKey(prev, -7)
                      : shiftDateKey(prev, -1),
                );
              }}
              onNext={() => {
                setDietStepDir("next");
                setDietDateKey((prev) =>
                  dietPeriodTab === "Monthly"
                    ? shiftMonthKey(prev, 1)
                    : dietPeriodTab === "Weekly"
                      ? shiftDateKey(prev, 7)
                      : shiftDateKey(prev, 1),
                );
              }}
            />
          </div>

          {tabLoading ? (
            <div className="mt-6 flex items-center justify-center gap-2.5 rounded-2xl border border-[#E6ECF5] bg-white p-8 text-sm text-[#4B5563]">
              <Spinner size="sm" className="text-[#0B3575]" />
              <span>Loading diet records...</span>
            </div>
          ) : dietPeriodTab === "Daily" ? (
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
                      {(dietSummary?.meals || []).map((row) => (
                        <tr key={row.mealType} className="border-b border-[#EDF1F7]">
                          <td className="px-5 py-3.5 text-[#0B0F19]">
                            {row.meal}
                          </td>
                          <td className="px-5 py-3.5 text-[#0B0F19]">
                            {row.foods || "—"}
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
                          {dietSummary?.totals?.kcal ?? 0} kcal
                        </td>
                        <td className="px-5 py-3.5 text-[#0B0F19]">
                          {dietSummary?.totals?.protein ?? 0} g
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  { label: "Carbs", value: `${dietSummary?.totals?.carbs ?? 0} g` },
                  { label: "Fat", value: `${dietSummary?.totals?.fat ?? 0} g` },
                  { label: "Salt", value: `${dietSummary?.totals?.salt ?? 0} g` },
                  { label: "Fluid", value: `${dietSummary?.totals?.fluid ?? 0} ml` },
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
          ) : (
            <>
              <div className="mt-4">
                <LoadingButton
                  type="button"
                  loading={tabLoading}
                  loadingText="Loading..."
                  onClick={() =>
                    setFoodModalData(
                      dietSummary?.foodBreakdown
                        ? {
                            ...dietSummary.foodBreakdown,
                            subtitle: `${userDetail.name}. All meals combined.`,
                          }
                        : null,
                    )
                  }
                  disabled={!dietSummary?.foodBreakdown}
                  className="cursor-pointer rounded-lg bg-[#0B3575] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#082A5E]"
                >
                  {dietPeriodTab === "Weekly"
                    ? "View all food eaten this week"
                    : "View all food eaten this month"}
                </LoadingButton>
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
                      {(dietSummary?.rows || []).length === 0 ? (
                        <tr>
                          <td
                            colSpan={7}
                            className="px-5 py-10 text-center text-sm text-[#6B7280]"
                          >
                            No meals logged during this period.
                          </td>
                        </tr>
                      ) : (
                        dietSummary.rows.map((row) => (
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
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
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
              loading={tabLoading}
              ariaLabel="Workout history period"
            />

            <PeriodStepper
              label={workoutSummary?.label || workoutDateKey}
              loading={tabLoading}
              loadingDirection={workoutStepDir}
              onPrev={() => {
                setWorkoutStepDir("prev");
                setWorkoutDateKey((prev) =>
                  workoutPeriodTab === "Monthly"
                    ? shiftMonthKey(prev, -1)
                    : workoutPeriodTab === "Weekly"
                      ? shiftDateKey(prev, -7)
                      : shiftDateKey(prev, -1),
                );
              }}
              onNext={() => {
                setWorkoutStepDir("next");
                setWorkoutDateKey((prev) =>
                  workoutPeriodTab === "Monthly"
                    ? shiftMonthKey(prev, 1)
                    : workoutPeriodTab === "Weekly"
                      ? shiftDateKey(prev, 7)
                      : shiftDateKey(prev, 1),
                );
              }}
            />
          </div>

          {tabLoading ? (
            <div className="mt-6 flex items-center justify-center gap-2.5 rounded-2xl border border-[#E6ECF5] bg-white p-8 text-sm text-[#4B5563]">
              <Spinner size="sm" className="text-[#0B3575]" />
              <span>Loading workout records...</span>
            </div>
          ) : workoutPeriodTab === "Daily" ? (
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
                    {(workoutSummary?.rows || []).length === 0 ? (
                      <tr>
                        <td
                          colSpan={4}
                          className="px-5 py-10 text-center text-sm text-[#6B7280]"
                        >
                          No workouts logged on {workoutSummary?.label || workoutDateKey}.
                        </td>
                      </tr>
                    ) : (
                      workoutSummary.rows.map((row) => (
                        <tr
                          key={row.id || row.video}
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
          ) : (
            <>
              <div className="mt-4">
                <LoadingButton
                  type="button"
                  loading={tabLoading}
                  loadingText="Loading..."
                  onClick={() =>
                    setWorkoutModalData(
                      workoutSummary?.summaryModal
                        ? {
                            ...workoutSummary.summaryModal,
                            subtitle: `${userDetail.name}. ${workoutSummary.summaryModal.subtitle}`,
                          }
                        : null,
                    )
                  }
                  disabled={!workoutSummary?.summaryModal}
                  className="cursor-pointer rounded-lg bg-[#0B3575] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#082A5E]"
                >
                  {workoutPeriodTab === "Weekly"
                    ? "View workout summary for this week"
                    : "View workout summary for this month"}
                </LoadingButton>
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
                      {(workoutSummary?.rows || []).length === 0 ? (
                        <tr>
                          <td
                            colSpan={5}
                            className="px-5 py-10 text-center text-sm text-[#6B7280]"
                          >
                            No workouts recorded for this period.
                          </td>
                        </tr>
                      ) : (
                        workoutSummary.rows.map((row) => (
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
          )}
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
