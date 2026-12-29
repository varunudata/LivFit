import React, { useState } from "react";
import { Pressable, ScrollView, Text } from "react-native";
import { DailyNutritionBanner } from "../../components/DailyNutritionBanner";
import { GradientButton } from "../../components/GradientButton";
import { MealEditorCard } from "../../components/MealEditorCard";
import { NutritionSummaryCard } from "../../components/NutritionSummaryCard";
import { ScreenBackground } from "../../components/ScreenBackground";
import { ScreenHeader } from "../../components/ScreenHeader";
import { useAppContext } from "../../context/AppContext";
import { formatDateKey, MEAL_SLOTS } from "../../data/mockFoods";
import { computeDayTotals } from "../../utils/dietCalculations";
import { COLORS } from "../../utils/theme";

const MONTHS_SHORT = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

function formatShortDate(dateKey) {
  const [, m, d] = dateKey.split("-").map(Number);
  return `${d} ${MONTHS_SHORT[m - 1]}`;
}

function cloneDayMeals(meals) {
  const copy = {};
  for (const slot of MEAL_SLOTS) {
    copy[slot.key] = (meals[slot.key] || []).map((item) => ({ ...item }));
  }
  return copy;
}

/**
 * 11-1-DT03 — Edit past day screen.
 */
export function EditPastDayScreen({ navigation, route }) {
  const dateKey = route.params?.dateKey || formatDateKey(new Date());
  const { nutritionTargets, getDayMeals, saveDayMeals } = useAppContext();

  const [draftMeals, setDraftMeals] = useState(() =>
    cloneDayMeals(getDayMeals(dateKey)),
  );

  const shortDate = formatShortDate(dateKey);
  const dayTotals = computeDayTotals(draftMeals);

  function handleChangeFood(slotKey, itemId, nextFoodId) {
    setDraftMeals((prev) => ({
      ...prev,
      [slotKey]: (prev[slotKey] || []).map((item) =>
        item.id === itemId ? { ...item, foodId: nextFoodId } : item,
      ),
    }));
  }

  function handleChangeQty(slotKey, itemId, delta) {
    setDraftMeals((prev) => ({
      ...prev,
      [slotKey]: (prev[slotKey] || [])
        .map((item) =>
          item.id === itemId
            ? { ...item, quantity: Math.max(0, item.quantity + delta) }
            : item,
        )
        .filter((item) => item.quantity > 0),
    }));
  }

  function handleAddFood(slotKey, foodId) {
    setDraftMeals((prev) => ({
      ...prev,
      [slotKey]: [
        ...(prev[slotKey] || []),
        {
          id: `${slotKey}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          foodId,
          quantity: 1,
        },
      ],
    }));
  }

  function handleSave() {
    saveDayMeals(dateKey, draftMeals);
    navigation.goBack();
  }

  return (
    <ScreenBackground>
      <ScreenHeader
        title={`Edit ${shortDate}`}
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        <DailyNutritionBanner
          title={`Calories for ${shortDate}`}
          totals={dayTotals}
          targets={nutritionTargets}
        />

        {MEAL_SLOTS.map((slot) => (
          <MealEditorCard
            key={slot.key}
            title={slot.label}
            items={draftMeals[slot.key] || []}
            onChangeFood={(itemId, foodId) =>
              handleChangeFood(slot.key, itemId, foodId)
            }
            onChangeQty={(itemId, delta) =>
              handleChangeQty(slot.key, itemId, delta)
            }
            onAddFood={(foodId) => handleAddFood(slot.key, foodId)}
          />
        ))}

        <NutritionSummaryCard
          title="Total taken and target"
          values={dayTotals}
          targets={nutritionTargets}
          mode="remaining"
        />

        <GradientButton
          title="Save changes"
          variant="black"
          onPress={handleSave}
          style={{ marginTop: 20 }}
        />

        <Pressable
          onPress={() => navigation.goBack()}
          style={{ marginTop: 14, alignItems: "center", paddingVertical: 8 }}
        >
          <Text style={{ fontSize: 15, fontWeight: "600", color: COLORS.link }}>
            Cancel
          </Text>
        </Pressable>
      </ScrollView>
    </ScreenBackground>
  );
}
