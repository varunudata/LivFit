import React from "react";
import { Text, View } from "react-native";
import { CARD_SURFACE, COLORS, SHADOWS } from "../utils/theme";
import { ProgressBar } from "./ProgressBar";

/**
 * Shared top calorie bar + 5 nutrient pill row matching 10-DT02, 11-0-DT03, and 11-1-DT03.
 */
export function DailyNutritionBanner({
  title = "Calories today",
  totals,
  targets,
}) {
  const pills = [
    { label: "Protein", value: `${totals.protein}g`, sub: `of ${targets.protein}g` },
    { label: "Carbs", value: `${totals.carbs}g`, sub: `of ${targets.carbs}g` },
    { label: "Fat", value: `${totals.fat}g`, sub: `of ${targets.fat}g` },
    { label: "Salt", value: `${totals.salt}g`, sub: `of ${targets.salt}g` },
    { label: "Fluid", value: `${totals.fluid}ml`, sub: `of ${targets.fluid}ml` },
  ];

  return (
    <View style={{ marginBottom: 14 }}>
      <View
        style={[
          {
            borderRadius: 16,
            padding: 14,
          },
          CARD_SURFACE,
          SHADOWS.card,
        ]}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 8,
          }}
        >
          <Text style={{ fontSize: 13, fontWeight: "500", color: "#334155" }}>
            {title}
          </Text>
          <Text style={{ fontSize: 13, fontWeight: "800", color: COLORS.ink }}>
            {totals.kcal} / {targets.calories} kcal
          </Text>
        </View>
        <ProgressBar
          progress={targets.calories > 0 ? totals.kcal / targets.calories : 0}
          tone="calorie"
          height={8}
        />
      </View>

      <View
        style={{
          marginTop: 10,
          flexDirection: "row",
          justifyContent: "space-between",
          gap: 6,
        }}
      >
        {pills.map((pill) => (
          <View
            key={pill.label}
            style={[
              {
                flex: 1,
                alignItems: "center",
                borderRadius: 12,
                paddingHorizontal: 3,
                paddingVertical: 10,
              },
              CARD_SURFACE,
              SHADOWS.card,
            ]}
          >
            <Text style={{ fontSize: 10, fontWeight: "500", color: COLORS.muted }}>
              {pill.label}
            </Text>
            <Text
              style={{
                marginTop: 3,
                fontSize: 13.5,
                fontWeight: "800",
                color: COLORS.ink,
              }}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.78}
            >
              {pill.value}
            </Text>
            <Text
              style={{
                marginTop: 2,
                fontSize: 9.5,
                color: COLORS.muted,
              }}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.78}
            >
              {pill.sub}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}
