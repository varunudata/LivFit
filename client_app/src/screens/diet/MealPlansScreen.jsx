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
          General reference meal plans only. Personalized nutritionist-assigned
          plans are not yet enabled.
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
