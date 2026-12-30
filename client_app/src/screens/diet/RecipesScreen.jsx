import React from "react";
import { ScrollView, Text, View } from "react-native";
import { ScreenBackground } from "../../components/ScreenBackground";
import { ScreenHeader } from "../../components/ScreenHeader";
import { SAMPLE_RECIPES } from "../../data/mockFoods";
import { CARD_SURFACE, COLORS, SHADOWS } from "../../utils/theme";

/**
 * Secondary screen linked from the "Recipes" tile in 09-DT01.
 */
export function RecipesScreen({ navigation }) {
  return (
    <ScreenBackground>
      <ScreenHeader title="Recipes" onBack={() => navigation.goBack()} />

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 36 }}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={{
            alignSelf: "flex-start",
            marginBottom: 8,
            borderRadius: 999,
            backgroundColor: "#FEF3C7",
            paddingHorizontal: 10,
            paddingVertical: 4,
          }}
        >
          <Text
            style={{
              fontSize: 10.5,
              fontWeight: "800",
              letterSpacing: 0.8,
              color: "#92400E",
            }}
          >
            SAMPLE REFERENCE
          </Text>
        </View>
        <Text
          style={{
            marginBottom: 16,
            fontSize: 13,
            lineHeight: 20,
            color: COLORS.muted,
          }}
        >
          General reference recipe examples for recovery nutrition. Always
          follow guidance from your care team.
        </Text>

        {SAMPLE_RECIPES.map((recipe) => (
          <View
            key={recipe.id}
            style={[
              {
                marginBottom: 14,
                borderRadius: 16,
                padding: 16,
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
              }}
            >
              <Text style={{ fontSize: 16, fontWeight: "800", color: COLORS.navy }}>
                {recipe.title}
              </Text>
              <View
                style={{
                  borderRadius: 999,
                  backgroundColor: "#EDF3FF",
                  paddingHorizontal: 10,
                  paddingVertical: 4,
                }}
              >
                <Text
                  style={{ fontSize: 11.5, fontWeight: "700", color: COLORS.navy }}
                >
                  {recipe.prepTime}
                </Text>
              </View>
            </View>
            <Text
              style={{
                marginTop: 6,
                fontSize: 12.5,
                fontWeight: "600",
                color: COLORS.slate,
              }}
            >
              {recipe.macros}
            </Text>
            <Text
              style={{
                marginTop: 6,
                fontSize: 13,
                lineHeight: 20,
                color: COLORS.muted,
              }}
            >
              {recipe.summary}
            </Text>
          </View>
        ))}
      </ScrollView>
    </ScreenBackground>
  );
}
