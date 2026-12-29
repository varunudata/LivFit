import React from "react";
import { Pressable, Text, View } from "react-native";
import { COLORS, SHADOWS } from "../utils/theme";

export function SegmentedTabs({ options, activeKey, onChange }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
      {options.map((option) => {
        const isActive = option.key === activeKey;
        return (
          <Pressable
            key={option.key}
            onPress={() => onChange(option.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            style={[
              {
                flex: 1,
                height: 46,
                borderRadius: 12,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: isActive ? COLORS.navy : COLORS.surface,
                borderWidth: isActive ? 0 : 1,
                borderColor: COLORS.cardBorder,
              },
              SHADOWS.card,
            ]}
          >
            <Text
              style={{
                fontSize: 14,
                fontWeight: "700",
                color: isActive ? "#FFFFFF" : COLORS.navy,
              }}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
