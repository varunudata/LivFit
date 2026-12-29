import React from "react";
import { ActivityIndicator, Pressable, Text, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { ScreenBackground } from "../../components/ScreenBackground";
import { useNavLoading } from "../../hooks/useNavLoading";
import { CARD_SURFACE, COLORS, SHADOWS } from "../../utils/theme";

const ROWS = [
  [
    {
      key: "FoodLog",
      title: "Test",
      subtitle: "Log today's meals",
      primary: true,
    },
    {
      key: "DietRecall",
      title: "Recall",
      subtitle: "Daily, weekly, monthly",
      primary: false,
    },
  ],
  [
    {
      key: "MealPlans",
      title: "Meal plans",
      subtitle: "From your nutritionist",
      primary: false,
    },
    {
      key: "Recipes",
      title: "Recipes",
      subtitle: "Healthy dishes",
      primary: false,
    },
  ],
];

/**
 * 09-DT01 — Diet tracker Menu (merged).
 */
export function DietMenuScreen({ navigation }) {
  const { navigatingKey, navigateWithLoading } = useNavLoading(navigation);

  return (
    <ScreenBackground style={{ paddingHorizontal: 20 }}>
      <View style={{ paddingTop: 8 }}>
        <Pressable
          onPress={() => navigation.goBack()}
          accessibilityLabel="Back to Dive in"
          style={{
            width: 38,
            height: 38,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Ionicons name="chevron-back" size={24} color={COLORS.navy} />
        </Pressable>
      </View>

      <Text
        style={{
          marginTop: 18,
          textAlign: "center",
          fontSize: 32,
          fontWeight: "800",
          color: COLORS.navy,
        }}
      >
        Diet tracker
      </Text>

      <View style={{ marginTop: 34, gap: 16 }}>
        {ROWS.map((row, rowIdx) => (
          <View key={rowIdx} style={{ flexDirection: "row", gap: 16 }}>
            {row.map((tile) => {
              const isLoading = navigatingKey === tile.key;
              return (
                <TouchableOpacity
                  key={tile.key}
                  activeOpacity={0.86}
                  disabled={Boolean(navigatingKey)}
                  onPress={() =>
                    navigateWithLoading(tile.key, () =>
                      navigation.navigate(tile.key),
                    )
                  }
                  accessibilityState={{ busy: isLoading }}
                  style={[
                    {
                      flex: 1,
                      height: 168,
                      borderRadius: 20,
                      backgroundColor: tile.primary ? COLORS.navy : COLORS.surface,
                      alignItems: "center",
                      justifyContent: "center",
                      paddingHorizontal: 14,
                      opacity: isLoading ? 0.88 : 1,
                    },
                    !tile.primary && CARD_SURFACE,
                    tile.primary ? SHADOWS.button : SHADOWS.card,
                  ]}
                >
                  {isLoading ? (
                    <ActivityIndicator
                      size="small"
                      color={tile.primary ? "#FFFFFF" : COLORS.navy}
                    />
                  ) : (
                    <>
                      <Text
                        style={{
                          textAlign: "center",
                          fontSize: 20,
                          fontWeight: "800",
                          color: tile.primary ? "#FFFFFF" : COLORS.navy,
                        }}
                      >
                        {tile.title}
                      </Text>
                      <Text
                        style={{
                          marginTop: 8,
                          textAlign: "center",
                          fontSize: 13.5,
                          color: tile.primary ? "#DBEAFE" : "#1E3A6E",
                        }}
                      >
                        {tile.subtitle}
                      </Text>
                    </>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        ))}
      </View>
    </ScreenBackground>
  );
}
