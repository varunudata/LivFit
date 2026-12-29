import React from "react";
import { ScrollView, Text, View } from "react-native";
import { ScreenBackground } from "../../components/ScreenBackground";
import { ScreenHeader } from "../../components/ScreenHeader";
import { SAMPLE_MEAL_PLANS } from "../../data/mockFoods";
import { CARD_SURFACE, COLORS, SHADOWS } from "../../utils/theme";

/**
 * Secondary screen linked from the "Meal plans" tile in 09-DT01.
 */
export function MealPlansScreen({ navigation }) {
  return (
    <ScreenBackground>
      <ScreenHeader title="Meal plans" onBack={() => navigation.goBack()} />

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 36 }}
        showsVerticalScrollIndicator={false}
      >
        <Text
          style={{
            marginBottom: 16,
            fontSize: 13,
            lineHeight: 20,
            color: COLORS.muted,
          }}
        >
          Sample nutritionist meal plans. Personalised plans assigned by your
          LIVfit Care team will sync in Phase 4.
        </Text>

        {SAMPLE_MEAL_PLANS.map((plan) => (
          <View
            key={plan.id}
            style={[
              {
                marginBottom: 16,
                borderRadius: 16,
                padding: 16,
              },
              CARD_SURFACE,
              SHADOWS.card,
            ]}
          >
            <Text style={{ fontSize: 16, fontWeight: "800", color: COLORS.navy }}>
              {plan.title}
            </Text>
            <Text style={{ marginTop: 4, fontSize: 12.5, color: COLORS.muted }}>
              {plan.subtitle}
            </Text>
            <View
              style={{
                marginTop: 10,
                borderRadius: 12,
                backgroundColor: "#EDF3FF",
                paddingHorizontal: 12,
                paddingVertical: 8,
              }}
            >
              <Text
                style={{ fontSize: 12.5, fontWeight: "700", color: COLORS.navy }}
              >
                {plan.targetSummary}
              </Text>
            </View>
            <View style={{ marginTop: 12, gap: 6 }}>
              {plan.meals.map((line, i) => (
                <Text
                  key={i}
                  style={{ fontSize: 13, lineHeight: 20, color: COLORS.slate }}
                >
                  • {line}
                </Text>
              ))}
            </View>
          </View>
        ))}
      </ScrollView>
    </ScreenBackground>
  );
}
