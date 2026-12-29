import React from "react";
import { Pressable, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { CARD_SURFACE, COLORS, SHADOWS } from "../utils/theme";

export function PeriodStepper({ label, onPrev, onNext, disableNext = false }) {
  return (
    <View
      style={{
        marginTop: 14,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
      }}
    >
      <Pressable
        onPress={onPrev}
        accessibilityRole="button"
        accessibilityLabel="Previous period"
        style={[
          {
            width: 40,
            height: 40,
            borderRadius: 12,
            alignItems: "center",
            justifyContent: "center",
          },
          CARD_SURFACE,
          SHADOWS.card,
        ]}
      >
        <Ionicons name="chevron-back" size={18} color={COLORS.navy} />
      </Pressable>

      <Text style={{ fontSize: 16, fontWeight: "700", color: COLORS.ink }}>
        {label}
      </Text>

      <Pressable
        onPress={onNext}
        disabled={disableNext}
        accessibilityRole="button"
        accessibilityLabel="Next period"
        style={[
          {
            width: 40,
            height: 40,
            borderRadius: 12,
            alignItems: "center",
            justifyContent: "center",
            opacity: disableNext ? 0.35 : 1,
          },
          CARD_SURFACE,
          SHADOWS.card,
        ]}
      >
        <Ionicons name="chevron-forward" size={18} color={COLORS.navy} />
      </Pressable>
    </View>
  );
}
