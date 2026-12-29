import React from "react";
import { Text, View } from "react-native";
import { formatRemainingLabel } from "../utils/dietCalculations";
import { CARD_SURFACE, COLORS, SHADOWS } from "../utils/theme";
import { ProgressBar } from "./ProgressBar";

/**
 * Shared 6-metric horizontal bar card matching 10-DT02, 11-0-DT03, 11-1-DT03, 12-DT04, 13-DT05.
 */
export function NutritionSummaryCard({
  title,
  values,
  targets,
  mode = "remaining",
}) {
  const rows = [
    {
      label: "Calories",
      taken: values.kcal,
      target: targets.calories,
      rightText:
        mode === "average"
          ? `${values.kcal} kcal`
          : formatRemainingLabel(values.kcal, targets.calories, "kcal"),
    },
    {
      label: "Protein",
      taken: values.protein,
      target: targets.protein,
      rightText:
        mode === "average"
          ? `${values.protein} g`
          : formatRemainingLabel(values.protein, targets.protein, "g"),
    },
    {
      label: "Carbs",
      taken: values.carbs,
      target: targets.carbs,
      rightText:
        mode === "average"
          ? `${values.carbs} g`
          : formatRemainingLabel(values.carbs, targets.carbs, "g"),
    },
    {
      label: "Fat",
      taken: values.fat,
      target: targets.fat,
      rightText:
        mode === "average"
          ? `${values.fat} g`
          : formatRemainingLabel(values.fat, targets.fat, "g"),
    },
    {
      label: "Salt",
      taken: values.salt,
      target: targets.salt,
      rightText:
        mode === "average"
          ? `${values.salt} g`
          : formatRemainingLabel(values.salt, targets.salt, "g", true),
    },
    {
      label: "Fluid",
      taken: values.fluid,
      target: targets.fluid,
      rightText:
        mode === "average"
          ? `${values.fluid} ml`
          : formatRemainingLabel(values.fluid, targets.fluid, "ml"),
    },
  ];

  return (
    <View
      style={[
        {
          borderRadius: 16,
          padding: 16,
        },
        CARD_SURFACE,
        SHADOWS.card,
      ]}
    >
      <Text
        style={{
          marginBottom: 14,
          fontSize: 16,
          fontWeight: "800",
          color: COLORS.ink,
        }}
      >
        {title}
      </Text>
      {rows.map((row, idx) => (
        <View
          key={row.label}
          style={{ marginBottom: idx < rows.length - 1 ? 14 : 0 }}
        >
          <View
            style={{
              marginBottom: 6,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Text style={{ fontSize: 13, fontWeight: "500", color: "#334155" }}>
              {row.label}
            </Text>
            <Text style={{ fontSize: 13, fontWeight: "800", color: COLORS.ink }}>
              {row.rightText}
            </Text>
          </View>
          <ProgressBar
            progress={row.target > 0 ? row.taken / row.target : 0}
            tone="navy"
            height={8}
          />
        </View>
      ))}
    </View>
  );
}
