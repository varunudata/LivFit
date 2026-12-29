import React from "react";
import { View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { COLORS } from "../utils/theme";

export function ProgressBar({ progress = 0, tone = "navy", height = 8 }) {
  const clamped = Math.max(0, Math.min(1, progress));
  const widthPct = `${Math.round(clamped * 100)}%`;

  return (
    <View
      style={{
        width: "100%",
        height,
        borderRadius: 999,
        backgroundColor: "#E2E7F2",
        overflow: "hidden",
      }}
    >
      {tone === "calorie" ? (
        <LinearGradient
          colors={[COLORS.calorieStart, COLORS.calorieEnd]}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={{ width: widthPct, height: "100%", borderRadius: 999 }}
        />
      ) : (
        <View
          style={{
            width: widthPct,
            height: "100%",
            borderRadius: 999,
            backgroundColor: COLORS.navy,
          }}
        />
      )}
    </View>
  );
}
