import React, { useState } from "react";
import { RefreshControl, ScrollView, Text, View } from "react-native";
import { DataTableCard } from "../../components/DataTableCard";
import { GradientButton } from "../../components/GradientButton";
import { PeriodStepper } from "../../components/PeriodStepper";
import { ProgressBar } from "../../components/ProgressBar";
import { ScreenBackground } from "../../components/ScreenBackground";
import { ScreenHeader } from "../../components/ScreenHeader";
import { SegmentedTabs } from "../../components/SegmentedTabs";
import { useAppContext } from "../../context/AppContext";
import { useNavLoading } from "../../hooks/useNavLoading";
import { formatDateKey, shiftDateKey } from "../../data/mockFoods";
import { CARD_SURFACE, COLORS, SHADOWS } from "../../utils/theme";
import {
  computeWeeklyStreak,
  computeWorkoutPeriodSummary,
  formatMinutesToDuration,
  getMonthDateKeys,
  getWeekDateKeys,
} from "../../utils/workoutCalculations";

const MONTHS_SHORT = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];
const MONTHS_LONG = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

function formatDailyLabel(dateKey, todayKey) {
  const [y, m, d] = dateKey.split("-").map(Number);
  const shortStr = `${d} ${MONTHS_SHORT[m - 1]}`;
  if (dateKey === todayKey) return `Today, ${shortStr}`;
  if (dateKey === shiftDateKey(todayKey, -1)) return `Yesterday, ${shortStr}`;
  return `${shortStr} ${y}`;
}

function formatWeekRangeLabel(weekKeys) {
  const [, sm, sd] = weekKeys[0].split("-").map(Number);
  const [, em, ed] = weekKeys[6].split("-").map(Number);
  if (sm === em) return `${sd} – ${ed} ${MONTHS_SHORT[em - 1]}`;
  return `${sd} ${MONTHS_SHORT[sm - 1]} – ${ed} ${MONTHS_SHORT[em - 1]}`;
}

/**
 * 17-WB06 (Daily), 18-WB07 (Weekly), 19-WB08 (Monthly) — My progress screen.
 */
export function WorkoutProgressScreen({ navigation }) {
  const { navigatingKey, navigateWithLoading } = useNavLoading(navigation);
  const {
    workoutHistory,
    workoutGoals,
    workspaceRefreshing,
    refreshWorkspace,
  } = useAppContext();
  const todayDate = new Date();
  const todayKey = formatDateKey(todayDate);

  const [activeTab, setActiveTab] = useState("daily");
  const [selectedDateKey, setSelectedDateKey] = useState(todayKey);
  const [weekAnchorKey, setWeekAnchorKey] = useState(todayKey);
  const [monthCursor, setMonthCursor] = useState({
    year: todayDate.getFullYear(),
    monthIndex: todayDate.getMonth(),
  });

  const streak = computeWeeklyStreak(workoutHistory);
  const dailySummary = computeWorkoutPeriodSummary(
    workoutHistory,
    [selectedDateKey],
    1,
  );
  const weekKeys = getWeekDateKeys(weekAnchorKey);
  const weeklySummary = computeWorkoutPeriodSummary(
    workoutHistory,
    weekKeys,
    workoutGoals.weeklyWorkouts,
  );
  const monthKeys = getMonthDateKeys(monthCursor.year, monthCursor.monthIndex);
  const monthlySummary = computeWorkoutPeriodSummary(
    workoutHistory,
    monthKeys,
    workoutGoals.weeklyWorkouts * 4,
  );

  const latestSession = workoutHistory[0] || null;
  const remainingWorkouts = Math.max(
    0,
    workoutGoals.weeklyWorkouts - streak.completedCount,
  );
  const remainingMinutes = Math.max(
    0,
    workoutGoals.weeklyMinutes - streak.weeklyMinutes,
  );

  function shiftMonth(delta) {
    setMonthCursor((prev) => {
      const dt = new Date(prev.year, prev.monthIndex + delta, 1);
      return { year: dt.getFullYear(), monthIndex: dt.getMonth() };
    });
  }

  function renderKpiRow(summary) {
    return (
      <View style={{ marginTop: 16, flexDirection: "row", gap: 10 }}>
        <View
          style={[
            {
              flex: 1,
              borderRadius: 16,
              padding: 14,
            },
            CARD_SURFACE,
            SHADOWS.card,
          ]}
        >
          <Text style={{ fontSize: 11.5, color: COLORS.muted }}>
            Calories burned
          </Text>
          <Text
            style={{
              marginTop: 4,
              fontSize: 17,
              fontWeight: "800",
              color: COLORS.ink,
            }}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.78}
          >
            {summary.caloriesBurned.toLocaleString()} kcal
          </Text>
        </View>

        <View
          style={[
            {
              flex: 1,
              borderRadius: 16,
              padding: 14,
            },
            CARD_SURFACE,
            SHADOWS.card,
          ]}
        >
          <Text style={{ fontSize: 11.5, color: COLORS.muted }}>Time spent</Text>
          <Text
            style={{
              marginTop: 4,
              fontSize: 17,
              fontWeight: "800",
              color: COLORS.ink,
            }}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.78}
          >
            {formatMinutesToDuration(summary.totalMinutes)}
          </Text>
        </View>

        <View
          style={[
            {
              flex: 1,
              borderRadius: 16,
              padding: 14,
            },
            CARD_SURFACE,
            SHADOWS.card,
          ]}
        >
          <Text style={{ fontSize: 11.5, color: COLORS.muted }}>Exercises</Text>
          <Text
            style={{
              marginTop: 4,
              fontSize: 17,
              fontWeight: "800",
              color: COLORS.ink,
            }}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.78}
          >
            {summary.totalExercises}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <ScreenBackground>
      <ScreenHeader title="My progress" onBack={() => navigation.goBack()} />

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 36 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={workspaceRefreshing}
            onRefresh={refreshWorkspace}
            tintColor={COLORS.navy}
            colors={[COLORS.navy]}
          />
        }
      >
        <SegmentedTabs
          options={[
            { key: "daily", label: "Daily" },
            { key: "weekly", label: "Weekly" },
            { key: "monthly", label: "Monthly" },
          ]}
          activeKey={activeTab}
          onChange={setActiveTab}
        />

        {activeTab === "daily" ? (
          <View>
            <PeriodStepper
              label={formatDailyLabel(selectedDateKey, todayKey)}
              onPrev={() => setSelectedDateKey((k) => shiftDateKey(k, -1))}
              onNext={() => setSelectedDateKey((k) => shiftDateKey(k, 1))}
              disableNext={selectedDateKey >= todayKey}
            />

            {renderKpiRow(dailySummary)}

            <View
              style={[
                {
                  marginTop: 16,
                  borderRadius: 16,
                  padding: 16,
                },
                CARD_SURFACE,
                SHADOWS.card,
              ]}
            >
              <View
                style={{
                  marginBottom: 8,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <Text
                  style={{ fontSize: 13, fontWeight: "500", color: COLORS.slate }}
                >
                  Weekly goal
                </Text>
                <Text
                  style={{ fontSize: 13, fontWeight: "800", color: COLORS.ink }}
                >
                  {streak.completedCount} of {workoutGoals.weeklyWorkouts}{" "}
                  workouts
                </Text>
              </View>
              <ProgressBar
                progress={streak.completedCount / workoutGoals.weeklyWorkouts}
                tone="navy"
                height={8}
              />

              <View
                style={{
                  marginBottom: 8,
                  marginTop: 16,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <Text
                  style={{ fontSize: 13, fontWeight: "500", color: COLORS.slate }}
                >
                  Workout time this week
                </Text>
                <Text
                  style={{ fontSize: 13, fontWeight: "800", color: COLORS.ink }}
                >
                  {formatMinutesToDuration(streak.weeklyMinutes)} /{" "}
                  {formatMinutesToDuration(workoutGoals.weeklyMinutes)}
                </Text>
              </View>
              <ProgressBar
                progress={streak.weeklyMinutes / workoutGoals.weeklyMinutes}
                tone="navy"
                height={8}
              />
            </View>

            <View
              style={[
                {
                  marginTop: 14,
                  borderRadius: 16,
                  padding: 16,
                },
                CARD_SURFACE,
                SHADOWS.card,
              ]}
            >
              <Text
                style={{ fontSize: 15, fontWeight: "800", color: COLORS.ink }}
              >
                Last workout
              </Text>
              <Text style={{ marginTop: 4, fontSize: 14, color: COLORS.slate }}>
                {latestSession
                  ? `${latestSession.title}, ${formatDailyLabel(latestSession.dateKey, todayKey)}`
                  : "No workouts logged yet"}
              </Text>
            </View>

            <View
              style={[
                {
                  marginTop: 14,
                  borderRadius: 16,
                  padding: 16,
                },
                CARD_SURFACE,
                SHADOWS.card,
              ]}
            >
              <Text
                style={{ fontSize: 15, fontWeight: "800", color: COLORS.ink }}
              >
                Do next
              </Text>
              <Text
                style={{
                  marginTop: 4,
                  fontSize: 14,
                  lineHeight: 20,
                  color: COLORS.slate,
                }}
              >
                {remainingWorkouts > 0
                  ? `${remainingWorkouts} more workout${remainingWorkouts === 1 ? "" : "s"} and ${formatMinutesToDuration(remainingMinutes)} this week. Suggested: lower body, 15 min, easy.`
                  : "Weekly workout goal reached! Consider gentle mobility stretching today."}
              </Text>
            </View>

            <View
              style={[
                {
                  marginTop: 14,
                  borderRadius: 16,
                  padding: 16,
                },
                CARD_SURFACE,
                SHADOWS.card,
              ]}
            >
              <Text
                style={{ fontSize: 15, fontWeight: "800", color: COLORS.ink }}
              >
                Achievements
              </Text>
              <Text style={{ marginTop: 4, fontSize: 14, color: COLORS.slate }}>
                {streak.completedCount}-day streak, Workout pro, Consistency star
              </Text>
            </View>

            <GradientButton
              title="Back to workouts"
              loadingTitle="Going back..."
              loading={navigatingKey === "Back"}
              variant="black"
              onPress={() =>
                navigateWithLoading("Back", () => navigation.goBack())
              }
              style={{ marginTop: 20 }}
            />
          </View>
        ) : null}

        {activeTab === "weekly" ? (
          <View>
            <PeriodStepper
              label={formatWeekRangeLabel(weekKeys)}
              onPrev={() => setWeekAnchorKey((k) => shiftDateKey(k, -7))}
              onNext={() => setWeekAnchorKey((k) => shiftDateKey(k, 7))}
            />

            {renderKpiRow(weeklySummary)}

            <View
              style={[
                {
                  marginTop: 16,
                  borderRadius: 16,
                  padding: 16,
                },
                CARD_SURFACE,
                SHADOWS.card,
              ]}
            >
              <Text
                style={{ fontSize: 15, fontWeight: "800", color: COLORS.ink }}
              >
                Goal completion
              </Text>
              <View
                style={{
                  marginBottom: 8,
                  marginTop: 8,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <Text style={{ fontSize: 13, color: COLORS.slate }}>
                  Workouts done
                </Text>
                <Text
                  style={{ fontSize: 13, fontWeight: "800", color: COLORS.ink }}
                >
                  {weeklySummary.goalCompletionPct}%
                </Text>
              </View>
              <ProgressBar
                progress={weeklySummary.goalCompletionPct / 100}
                tone="navy"
                height={8}
              />
            </View>

            <View
              style={[
                {
                  marginTop: 12,
                  borderRadius: 14,
                  paddingHorizontal: 16,
                  paddingVertical: 12,
                },
                CARD_SURFACE,
                SHADOWS.card,
              ]}
            >
              <Text style={{ fontSize: 13, color: COLORS.slate }}>
                Use arrows to move one period at a time.
              </Text>
            </View>

            <DataTableCard
              title="Workouts done this week"
              columns={[
                { key: "workout", label: "Workout", flex: 2.6, align: "left" },
                { key: "days", label: "Days", flex: 0.9, align: "right" },
                { key: "sets", label: "Sets", flex: 0.9, align: "right" },
              ]}
              rows={weeklySummary.rows}
              footerRow={
                weeklySummary.rows.length > 0
                  ? {
                      workout: "Total",
                      days: "",
                      sets: weeklySummary.totalSets,
                    }
                  : null
              }
              emptyText="No workouts completed during this week."
            />
          </View>
        ) : null}

        {activeTab === "monthly" ? (
          <View>
            <PeriodStepper
              label={`${MONTHS_LONG[monthCursor.monthIndex]} ${monthCursor.year}`}
              onPrev={() => shiftMonth(-1)}
              onNext={() => shiftMonth(1)}
            />

            {renderKpiRow(monthlySummary)}

            <View
              style={[
                {
                  marginTop: 16,
                  borderRadius: 16,
                  padding: 16,
                },
                CARD_SURFACE,
                SHADOWS.card,
              ]}
            >
              <Text
                style={{ fontSize: 15, fontWeight: "800", color: COLORS.ink }}
              >
                Goal completion
              </Text>
              <View
                style={{
                  marginBottom: 8,
                  marginTop: 8,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <Text style={{ fontSize: 13, color: COLORS.slate }}>
                  Workouts done
                </Text>
                <Text
                  style={{ fontSize: 13, fontWeight: "800", color: COLORS.ink }}
                >
                  {monthlySummary.goalCompletionPct}%
                </Text>
              </View>
              <ProgressBar
                progress={monthlySummary.goalCompletionPct / 100}
                tone="navy"
                height={8}
              />
            </View>

            <View
              style={[
                {
                  marginTop: 12,
                  borderRadius: 14,
                  paddingHorizontal: 16,
                  paddingVertical: 12,
                },
                CARD_SURFACE,
                SHADOWS.card,
              ]}
            >
              <Text style={{ fontSize: 13, color: COLORS.slate }}>
                Use arrows to move one period at a time.
              </Text>
            </View>

            <DataTableCard
              title="Workouts done this month"
              columns={[
                { key: "workout", label: "Workout", flex: 2.6, align: "left" },
                { key: "days", label: "Days", flex: 0.9, align: "right" },
                { key: "sets", label: "Sets", flex: 0.9, align: "right" },
              ]}
              rows={monthlySummary.rows}
              footerRow={
                monthlySummary.rows.length > 0
                  ? {
                      workout: "Total",
                      days: "",
                      sets: monthlySummary.totalSets,
                    }
                  : null
              }
              emptyText="No workouts completed during this month."
            />
          </View>
        ) : null}
      </ScrollView>
    </ScreenBackground>
  );
}
