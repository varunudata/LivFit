"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/DashboardShell";
import { FoodEatenModal } from "@/components/FoodEatenModal";
import { LoadingButton, LoadingLink, Spinner } from "@/components/LoadingButton";
import { Modal } from "@/components/Modal";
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
 * GET /api/users/:id, GET /api/diet/summary, GET /api/workouts/summary,
 * plus Admin-only PATCH /api/users/:id/role correction.
 */
export function UserDetailClient() {
  const params = useParams();
  const userId = typeof params?.id === "string" ? params.id : "";
  const { isAuthenticated, dailyTargets, staffProfile, refreshAll } =
    useAppContext();

  const isAdmin = staffProfile?.rawRole === "ADMIN";

  const [userDetail, setUserDetail] = useState(null);
  const [userLoading, setUserLoading] = useState(true);
  const [userError, setUserError] = useState("");
  const [banner, setBanner] = useState(null);

  const [mainTab, setMainTab] = useState("Summary");
  const [dietPeriodTab, setDietPeriodTab] = useState("Daily");
  const [workoutPeriodTab, setWorkoutPeriodTab] = useState("Daily");

  const [dietDateKey, setDietDateKey] = useState(todayDateKey);
  const [workoutDateKey, setWorkoutDateKey] = useState(todayDateKey);

  const [dietSummary, setDietSummary] = useState(null);
  const [dietError, setDietError] = useState("");
  const [workoutSummary, setWorkoutSummary] = useState(null);
  const [workoutError, setWorkoutError] = useState("");
  const [reloadNonce, setReloadNonce] = useState(0);
  const [tabLoading, setTabLoading] = useState(false);
  const [dietStepDir, setDietStepDir] = useState(null);
  const [workoutStepDir, setWorkoutStepDir] = useState(null);

  const [foodModalData, setFoodModalData] = useState(null);
  const [workoutModalData, setWorkoutModalData] = useState(null);

  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [roleReason, setRoleReason] = useState("");
  const [roleError, setRoleError] = useState("");
  const [roleSaving, setRoleSaving] = useState(false);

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
          email: u.email || "",
          phone: u.profile?.phone || "",
          status: u.status || "ACTIVE",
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
      setDietError("");
      try {
        const data = await careService.getDietSummary({
          userId,
          period: dietPeriodTab.toLowerCase(),
          date: dietDateKey,
        });
        if (active) setDietSummary(data);
      } catch (err) {
        if (active) {
          setDietSummary(null);
          setDietError(
            extractApiErrorMessage(err, "Unable to load diet summary."),
          );
        }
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
  }, [isAuthenticated, userId, mainTab, dietPeriodTab, dietDateKey, reloadNonce]);

  useEffect(() => {
    if (!isAuthenticated || !userId || mainTab !== "Workout") return undefined;
    let active = true;
    (async () => {
      setTabLoading(true);
      setWorkoutError("");
      try {
        const data = await careService.getWorkoutSummary({
          userId,
          period: workoutPeriodTab.toLowerCase(),
          date: workoutDateKey,
        });
        if (active) setWorkoutSummary(data);
      } catch (err) {
        if (active) {
          setWorkoutSummary(null);
          setWorkoutError(
            extractApiErrorMessage(err, "Unable to load workout summary."),
          );
        }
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
  }, [isAuthenticated, userId, mainTab, workoutPeriodTab, workoutDateKey, reloadNonce]);

  async function handleConfirmRoleCorrection() {
    if (!userDetail || roleSaving) return;
    const nextRole = userDetail.role === "DONOR" ? "RECIPIENT" : "DONOR";
    setRoleError("");
    setRoleSaving(true);
    try {
      const res = await careService.correctUserRole(userDetail.id, {
        role: nextRole,
        reason: roleReason,
      });
      const updatedRole = res?.user?.role || nextRole;
      setUserDetail((prev) =>
        prev
          ? {
              ...prev,
              role: updatedRole,
              type: updatedRole === "DONOR" ? "Donor" : "Recipient",
              meldAtSetup:
                updatedRole === "RECIPIENT" ? prev.meldAtSetup : null,
            }
          : prev,
      );
      setRoleModalOpen(false);
      setRoleReason("");
      setBanner({
        type: "success",
        text: `Role updated to ${updatedRole === "DONOR" ? "Donor" : "Recipient"} and recorded in the audit log.`,
      });
      refreshAll().catch(() => {});
    } catch (err) {
      setRoleError(extractApiErrorMessage(err, "Failed to update user role."));
    } finally {
      setRoleSaving(false);
    }
  }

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
        <div
          role="alert"
          className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-10 text-center"
        >
          <p className="text-base font-bold text-red-700">
            {userError || "User not found"}
          </p>
        </div>
      </DashboardShell>
    );
  }

  const calTarget = dailyTargets?.calories || 2200;
  const protTarget = dailyTargets?.protein || 90;
  const nextRoleLabel =
    userDetail.role === "DONOR" ? "Recipient" : "Donor";
  const canCorrectRole =
    isAdmin && (userDetail.role === "DONOR" || userDetail.role === "RECIPIENT");

  return (
    <DashboardShell title={pageTitle}>
      <div>
        <LoadingLink
          href="/users"
          className="inline-flex items-center text-sm font-medium text-[#1D4ED8] hover:underline"
        >
          ‹ All users
        </LoadingLink>

        <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-[18px] font-bold text-[#0B0F19]">
                {formatUserSubtitle(userDetail)}
              </h2>
              {userDetail.status && userDetail.status !== "ACTIVE" ? (
                <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                  {userDetail.status}
                </span>
              ) : null}
            </div>
            {userDetail.email || userDetail.phone ? (
              <p className="mt-1 text-xs text-[#4B5563]">
                {[userDetail.email, userDetail.phone].filter(Boolean).join(" · ")}
              </p>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <LoadingLink
              href={`/messages?user=${userDetail.id}`}
              className="rounded-lg border border-[#CBD5E1] bg-white px-4 py-2 text-xs font-semibold text-[#0B3575] transition-colors hover:bg-[#EAF0FA]"
            >
              Messages
            </LoadingLink>
            {canCorrectRole ? (
              <button
                type="button"
                onClick={() => {
                  setRoleReason("");
                  setRoleError("");
                  setRoleModalOpen(true);
                }}
                className="cursor-pointer rounded-lg border border-[#CBD5E1] bg-white px-4 py-2 text-xs font-semibold text-[#0B3575] transition-colors hover:bg-[#EAF0FA]"
              >
                Correct role
              </button>
            ) : null}
          </div>
        </div>

        {banner ? (
          <div
            role={banner.type === "error" ? "alert" : "status"}
            className={`mt-4 rounded-xl border px-4 py-2.5 text-sm font-medium ${
              banner.type === "error"
                ? "border-red-200 bg-red-50 text-red-700"
                : "border-emerald-200 bg-emerald-50 text-emerald-800"
            }`}
          >
            {banner.text}
          </div>
        ) : null}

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
          ) : dietError ? (
            <div
              role="alert"
              className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-medium text-red-700"
            >
              <span>{dietError}</span>
              <LoadingButton
                type="button"
                spinnerSize="xs"
                loading={tabLoading}
                onClick={() => setReloadNonce((n) => n + 1)}
                className="cursor-pointer rounded-lg bg-white px-3.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
              >
                Retry
              </LoadingButton>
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
          ) : workoutError ? (
            <div
              role="alert"
              className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-medium text-red-700"
            >
              <span>{workoutError}</span>
              <LoadingButton
                type="button"
                spinnerSize="xs"
                loading={tabLoading}
                onClick={() => setReloadNonce((n) => n + 1)}
                className="cursor-pointer rounded-lg bg-white px-3.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
              >
                Retry
              </LoadingButton>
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

      {canCorrectRole ? (
        <Modal
          open={roleModalOpen}
          title="Correct patient role"
          subtitle={`Change ${userDetail.name} from ${userDetail.type} to ${nextRoleLabel}.`}
          onClose={() => setRoleModalOpen(false)}
          preventClose={roleSaving}
          maxWidthClass="max-w-[480px]"
        >
          <div className="space-y-4">
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-900">
              This action updates the user&apos;s account role immediately and
              records an entry in the Admin audit log. Only Admins can perform
              role corrections.
            </div>

            <div className="flex items-center justify-between rounded-xl border border-[#E6ECF5] bg-[#F8FAFD] px-4 py-3 text-sm">
              <div>
                <p className="text-xs text-[#64748B]">Current role</p>
                <p className="font-bold text-[#0B0F19]">{userDetail.type}</p>
              </div>
              <span className="text-[#64748B]" aria-hidden="true">→</span>
              <div className="text-right">
                <p className="text-xs text-[#64748B]">New role</p>
                <p className="font-bold text-[#0B3575]">{nextRoleLabel}</p>
              </div>
            </div>

            <div>
              <label
                htmlFor="role-correction-reason"
                className="block text-sm font-medium text-[#0B0F19]"
              >
                Reason for correction (optional)
              </label>
              <textarea
                id="role-correction-reason"
                rows={3}
                maxLength={500}
                value={roleReason}
                onChange={(e) => setRoleReason(e.target.value)}
                placeholder="e.g. Selected wrong role during onboarding"
                className="mt-1.5 w-full rounded-lg border border-[#94A3B8] bg-white px-3.5 py-2.5 text-sm text-[#0B0F19] outline-none focus:border-[#0B3575] focus:ring-2 focus:ring-[#0B3575]/15"
              />
            </div>

            {roleError ? (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-700"
              >
                {roleError}
              </div>
            ) : null}

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setRoleModalOpen(false)}
                disabled={roleSaving}
                className="cursor-pointer rounded-lg px-4 py-2.5 text-sm font-semibold text-[#0B3575] hover:bg-[#F2F5FB] disabled:opacity-50"
              >
                Cancel
              </button>
              <LoadingButton
                type="button"
                loading={roleSaving}
                loadingText="Updating..."
                onClick={handleConfirmRoleCorrection}
                className="cursor-pointer rounded-lg bg-[#0B3575] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#082A5E]"
              >
                Confirm change
              </LoadingButton>
            </div>
          </div>
        </Modal>
      ) : null}
    </DashboardShell>
  );
}
