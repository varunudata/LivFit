import React from "react";
import { ActivityIndicator, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavLoading } from "../hooks/useNavLoading";
import { COLORS, SHADOWS } from "../utils/theme";

const NAV_ITEMS = [
  { key: "HomeDashboard", label: "Home" },
  { key: "Journal", label: "Journal" },
  { key: "UploadWorkout", label: "Upload\nworkout" },
  { key: "FindBuddy", label: "Find a\nbuddy" },
];

/**
 * Persistent 4-button obsidian black rounded pill dock matching
 * 07-ONB02, 08-ONB03, 14-WB01, and 20-PR01.
 */
export function BottomNavBar({ navigation, activeRoute }) {
  const insets = useSafeAreaInsets();
  const { navigatingKey, navigateWithLoading } = useNavLoading(navigation);

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 16,
        paddingTop: 10,
        paddingBottom: Math.max(insets.bottom, 16),
        gap: 8,
      }}
    >
      {NAV_ITEMS.map((item) => {
        const isActive = activeRoute === item.key;
        const isLoading = navigatingKey === item.key;
        return (
          <TouchableOpacity
            key={item.key}
            activeOpacity={0.85}
            disabled={isLoading}
            onPress={() => {
              if (isActive) return;
              navigateWithLoading(item.key, () =>
                navigation.navigate(item.key),
              );
            }}
            accessibilityRole="button"
            accessibilityLabel={item.label.replace("\n", " ")}
            accessibilityState={{ busy: isLoading }}
            style={[
              {
                flex: 1,
                height: 54,
                borderRadius: 12,
                alignItems: "center",
                justifyContent: "center",
                paddingHorizontal: 4,
                backgroundColor: COLORS.obsidian,
                borderWidth: isActive ? 1.5 : 0,
                borderColor: isActive ? "#82A6F3" : "transparent",
                opacity: isLoading ? 0.88 : 1,
              },
              SHADOWS.button,
            ]}
          >
            {isLoading ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text
                style={{
                  color: "#FFFFFF",
                  fontSize: 12.5,
                  fontWeight: "700",
                  textAlign: "center",
                  lineHeight: 15,
                }}
                numberOfLines={2}
              >
                {item.label}
              </Text>
            )}
            {isActive ? (
              <View
                style={{
                  position: "absolute",
                  bottom: 5,
                  width: 18,
                  height: 2.5,
                  borderRadius: 2,
                  backgroundColor: "#82A6F3",
                }}
              />
            ) : null}
          </TouchableOpacity>
        );
      })}
    </View>
  );
}
