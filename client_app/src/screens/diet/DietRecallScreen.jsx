import React, { useState } from "react";
import { RefreshControl, ScrollView, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { DailyNutritionBanner } from "../../components/DailyNutritionBanner";
import { DataTableCard } from "../../components/DataTableCard";
import { GradientButton } from "../../components/GradientButton";
import { NutritionSummaryCard } from "../../components/NutritionSummaryCard";
import { PeriodStepper } from "../../components/PeriodStepper";
import { ScreenBackground } from "../../components/ScreenBackground";
import { ScreenHeader } from "../../components/ScreenHeader";
import { SegmentedTabs } from "../../components/SegmentedTabs";
import { useAppContext } from "../../context/AppContext";
import { useNavLoading } from "../../hooks/useNavLoading";
import {
  FOOD_BY_ID,
  formatDateKey,
  MEAL_SLOTS,
  shiftDateKey,
} from "../../data/mockFoods";
import {
  buildFoodMap,
  computeDayTotals,
  computeMealTotals,
  computePeriodDietSummary,
} from "../../utils/dietCalculations";
import { CARD_SURFACE, COLORS, SHADOWS } from "../../utils/theme";
import { getMonthDateKeys, getWeekDateKeys } from "../../utils/workoutCalculations";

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
 * 11-0-DT03 (Daily), 12-DT04 (Weekly), 13-DT05 (Monthly) — Diet Recall screen.
 */
export function DietRecallScreen({ navigation }) {
  const { navigatingKey, navigateWithLoading } = useNavLoading(navigation);
  const {
    foodLibrary,
    dietLogsByDate,
    nutritionTargets,
    getDayMeals,
    workspaceRefreshing,
    refreshWorkspace,
  } = useAppContext();
  const foodMap = buildFoodMap(foodLibrary);
  const todayDate = new Date();
  const todayKey = formatDateKey(todayDate);

  const [activeTab, setActiveTab] = useState("daily");
  const [selectedDateKey, setSelectedDateKey] = useState(() =>
    shiftDateKey(todayKey, -1),
  );
  const [weekAnchorKey, setWeekAnchorKey] = useState(todayKey);
  const [monthCursor, setMonthCursor] = useState({
    year: todayDate.getFullYear(),
    monthIndex: todayDate.getMonth(),
  });

  const dayMeals = getDayMeals(selectedDateKey);
  const dayTotals = computeDayTotals(dayMeals, foodMap);

  const weekKeys = getWeekDateKeys(weekAnchorKey);
  const weeklySummary = computePeriodDietSummary(dietLogsByDate, weekKeys, foodMap);

  const monthKeys = getMonthDateKeys(monthCursor.year, monthCursor.monthIndex);
  const monthlySummary = computePeriodDietSummary(dietLogsByDate, monthKeys, foodMap);

  function shiftMonth(delta) {
    setMonthCursor((prev) => {
      const dt = new Date(prev.year, prev.monthIndex + delta, 1);
      return { year: dt.getFullYear(), monthIndex: dt.getMonth() };
    });
  }

  return (
    <ScreenBackground>
      <ScreenHeader title="Recall" onBack={() => navigation.goBack()} />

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

            <GradientButton
              title="Edit this day"
              loadingTitle="Opening..."
              loading={navigatingKey === "EditPastDay"}
              variant="black"
              icon={<Ionicons name="pencil" size={16} color="#FFFFFF" />}
              onPress={() =>
                navigateWithLoading("EditPastDay", () =>
                  navigation.navigate("EditPastDay", {
                    dateKey: selectedDateKey,
                  }),
                )
              }
              style={{ marginVertical: 16 }}
            />

            <DailyNutritionBanner
              title="Calories for the day"
              totals={dayTotals}
              targets={nutritionTargets}
            />

            {MEAL_SLOTS.map((slot) => {
              const items = dayMeals[slot.key] || [];
              const totals = computeMealTotals(items, foodMap);
              return (
                <View
                  key={slot.key}
                  style={[
                    {
                      marginBottom: 12,
                      borderRadius: 16,
                      padding: 16,
                    },
                    CARD_SURFACE,
                    SHADOWS.card,
                  ]}
                >
                  <Text
                    style={{
                      marginBottom: 8,
                      fontSize: 15,
                      fontWeight: "700",
                      color: COLORS.ink,
                    }}
                  >
                    {slot.label}
                  </Text>
                  {items.length === 0 ? (
                    <Text style={{ fontSize: 13, color: COLORS.muted }}>
                      No items logged.
                    </Text>
                  ) : (
                    <>
                      {items.map((item) => {
                        const food =
                          foodMap[item.foodItemId || item.foodId] ||
                          FOOD_BY_ID[item.foodId];
                        return (
                          <View
                            key={item.id}
                            style={{
                              marginBottom: 5,
                              flexDirection: "row",
                              alignItems: "center",
                              justifyContent: "space-between",
                            }}
                          >
                            <Text style={{ fontSize: 14, color: COLORS.ink }}>
                              {food?.name || item.customName || item.foodId}
                            </Text>
                            <Text
                              style={{
                                fontSize: 14,
                                fontWeight: "600",
                                color: COLORS.ink,
                              }}
                            >
                              × {item.quantity}
                            </Text>
                          </View>
                        );
                      })}
                      <Text
                        style={{
                          marginTop: 6,
                          fontSize: 12,
                          lineHeight: 18,
                          color: COLORS.muted,
                        }}
                      >
                        {totals.kcal} kcal, protein {totals.protein} g, carbs{" "}
                        {totals.carbs} g, fat {totals.fat} g, salt {totals.salt}{" "}
                        g, fluid {totals.fluid} ml
                      </Text>
                    </>
                  )}
                </View>
              );
            })}

            <NutritionSummaryCard
              title="Total taken and target"
              values={dayTotals}
              targets={nutritionTargets}
              mode="remaining"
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

            <View style={{ marginTop: 16 }}>
              <NutritionSummaryCard
                title="Average per day"
                values={weeklySummary.averages}
                targets={nutritionTargets}
                mode="average"
              />
            </View>

            <Text
              style={{
                marginTop: 12,
                paddingHorizontal: 4,
                fontSize: 12.5,
                color: COLORS.muted,
              }}
            >
              Averages count logged days only (
              {weeklySummary.loggedDays} logged day
              {weeklySummary.loggedDays === 1 ? "" : "s"}).
            </Text>

            <DataTableCard
              title="Food eaten this week"
              columns={[
                { key: "label", label: "Food", flex: 2.5, align: "left" },
                { key: "days", label: "Days", flex: 1, align: "right" },
                { key: "total", label: "Total", flex: 1, align: "right" },
              ]}
              rows={weeklySummary.foodRows}
              emptyText="No meals logged during this week."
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

            <View style={{ marginTop: 16 }}>
              <NutritionSummaryCard
                title="Average per day"
                values={monthlySummary.averages}
                targets={nutritionTargets}
                mode="average"
              />
            </View>

            <Text
              style={{
                marginTop: 12,
                paddingHorizontal: 4,
                fontSize: 12.5,
                color: COLORS.muted,
              }}
            >
              Averages count logged days only (
              {monthlySummary.loggedDays} logged day
              {monthlySummary.loggedDays === 1 ? "" : "s"}).
            </Text>

            <DataTableCard
              title="Food eaten this month"
              columns={[
                { key: "label", label: "Food", flex: 2.5, align: "left" },
                { key: "days", label: "Days", flex: 1, align: "right" },
                { key: "total", label: "Total", flex: 1, align: "right" },
              ]}
              rows={monthlySummary.foodRows}
              emptyText="No meals logged during this month."
            />
          </View>
        ) : null}
      </ScrollView>
    </ScreenBackground>
  );
}
