import React, { useEffect, useRef, useState } from "react";
import { Alert, Pressable, ScrollView, Text } from "react-native";
import { DailyNutritionBanner } from "../../components/DailyNutritionBanner";
import { GradientButton } from "../../components/GradientButton";
import { MealEditorCard } from "../../components/MealEditorCard";
import { NutritionSummaryCard } from "../../components/NutritionSummaryCard";
import { ScreenBackground } from "../../components/ScreenBackground";
import { ScreenHeader } from "../../components/ScreenHeader";
import { useAppContext } from "../../context/AppContext";
import { formatDateKey, MEAL_SLOTS } from "../../data/mockFoods";
import { buildFoodMap, computeDayTotals } from "../../utils/dietCalculations";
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
  const { foodLibrary, nutritionTargets, getDayMeals, saveDayMeals } = useAppContext();
  const foodMap = buildFoodMap(foodLibrary);

  const [draftMeals, setDraftMeals] = useState(() =>
    cloneDayMeals(getDayMeals(dateKey)),
  );
  const [isDirty, setIsDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const shortDate = formatShortDate(dateKey);
  const dayTotals = computeDayTotals(draftMeals, foodMap);

  function handleChangeFood(slotKey, itemId, nextFoodId) {
    setIsDirty(true);
    setDraftMeals((prev) => ({
      ...prev,
      [slotKey]: (prev[slotKey] || []).map((item) =>
        item.id === itemId ? { ...item, foodId: nextFoodId } : item,
      ),
    }));
  }

  function handleChangeQty(slotKey, itemId, delta) {
    setIsDirty(true);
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
    setIsDirty(true);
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

  function handleExit() {
    if (saving) return;
    if (!isDirty) {
      navigation.goBack();
      return;
    }
    Alert.alert(
      "Discard unsaved changes?",
      "Your meal edits for this day have not been saved.",
      [
        { text: "Keep editing", style: "cancel" },
        {
          text: "Discard",
          style: "destructive",
          onPress: () => navigation.goBack(),
        },
      ],
    );
  }

  async function handleSave() {
    if (saving) return;
    setSaving(true);
    setSaveError("");
    try {
      await saveDayMeals(dateKey, draftMeals);
      setIsDirty(false);
      navigation.goBack();
    } catch {
      if (isMountedRef.current) {
        setSaveError("Could not save changes. Please try again.");
      }
    } finally {
      if (isMountedRef.current) {
        setSaving(false);
      }
    }
  }

  return (
    <ScreenBackground>
      <ScreenHeader
        title={`Edit ${shortDate}`}
        onBack={handleExit}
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
            foodLibrary={foodLibrary}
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

        {saveError ? (
          <Text
            style={{
              marginTop: 12,
              textAlign: "center",
              fontSize: 13,
              fontWeight: "600",
              color: "#DC2626",
            }}
          >
            {saveError}
          </Text>
        ) : null}

        <GradientButton
          title="Save changes"
          loadingTitle="Saving..."
          loading={saving}
          variant="black"
          onPress={handleSave}
          style={{ marginTop: 20 }}
        />

        <Pressable
          onPress={handleExit}
          disabled={saving}
          style={{
            marginTop: 14,
            alignItems: "center",
            paddingVertical: 8,
            opacity: saving ? 0.5 : 1,
          }}
        >
          <Text style={{ fontSize: 15, fontWeight: "600", color: COLORS.link }}>
            Cancel
          </Text>
        </Pressable>
      </ScrollView>
    </ScreenBackground>
  );
}
