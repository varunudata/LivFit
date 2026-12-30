import React from "react";
import { Pressable, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "../utils/theme";

export function ScreenHeader({ title, onBack, rightElement }) {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 16,
        paddingTop: 8,
        paddingBottom: 12,
      }}
    >
      <Pressable
        onPress={onBack}
        disabled={!onBack}
        accessibilityRole="button"
        accessibilityLabel={`Go back from ${title}`}
        style={{
          flexDirection: "row",
          alignItems: "center",
          paddingVertical: 4,
          paddingRight: 12,
        }}
      >
        {onBack ? (
          <Ionicons
            name="chevron-back"
            size={24}
            color={COLORS.navy}
            style={{ marginRight: 2 }}
          />
        ) : null}
        <Text
          accessibilityRole="header"
          numberOfLines={1}
          style={{
            flexShrink: 1,
            fontSize: 23,
            fontWeight: "800",
            color: COLORS.navy,
            letterSpacing: -0.3,
          }}
        >
          {title}
        </Text>
      </Pressable>
      {rightElement || null}
    </View>
  );
}
