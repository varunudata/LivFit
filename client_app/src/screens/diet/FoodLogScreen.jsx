import React from "react";
import { RefreshControl, ScrollView } from "react-native";
import { DailyNutritionBanner } from "../../components/DailyNutritionBanner";
import { MealEditorCard } from "../../components/MealEditorCard";
import { NutritionSummaryCard } from "../../components/NutritionSummaryCard";
import { ScreenBackground } from "../../components/ScreenBackground";
import { ScreenHeader } from "../../components/ScreenHeader";
import { useAppContext } from "../../context/AppContext";
import { formatDateKey, MEAL_SLOTS } from "../../data/mockFoods";
import { buildFoodMap, computeDayTotals } from "../../utils/dietCalculations";
import { COLORS } from "../../utils/theme";

/**
 * 10-DT02 — Food log, today (redesigned).
 */
export function FoodLogScreen({ navigation }) {
  const {
    foodLibrary,
    nutritionTargets,
    workspaceRefreshing,
    refreshWorkspace,
    getDayMeals,
    updateMealItemQuantity,
    changeMealItemFood,
    addMealItem,
  } = useAppContext();

  const todayKey = formatDateKey(new Date());
  const foodMap = buildFoodMap(foodLibrary);
  const dayMeals = getDayMeals(todayKey);
  const dayTotals = computeDayTotals(dayMeals, foodMap);

  return (
    <ScreenBackground>
      <ScreenHeader
        title="Food log, today"
        onBack={() => navigation.goBack()}
      />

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
        <DailyNutritionBanner
          title="Calories today"
          totals={dayTotals}
          targets={nutritionTargets}
        />

        {MEAL_SLOTS.map((slot) => (
          <MealEditorCard
            key={slot.key}
            title={slot.label}
            items={dayMeals[slot.key] || []}
            foodLibrary={foodLibrary}
            onChangeFood={(itemId, foodId) =>
              changeMealItemFood(todayKey, slot.key, itemId, foodId)
            }
            onChangeQty={(itemId, delta) =>
              updateMealItemQuantity(todayKey, slot.key, itemId, delta)
            }
            onAddFood={(foodId) => addMealItem(todayKey, slot.key, foodId)}
          />
        ))}

        <NutritionSummaryCard
          title="Total taken and pending"
          values={dayTotals}
          targets={nutritionTargets}
          mode="remaining"
        />
      </ScrollView>
    </ScreenBackground>
  );
}
