import React from "react";
import { ScrollView, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { ScreenBackground } from "../../components/ScreenBackground";
import { ScreenHeader } from "../../components/ScreenHeader";
import { WORKOUT_DOS_AND_DONTS } from "../../data/mockWorkouts";
import { CARD_SURFACE, COLORS, SHADOWS } from "../../utils/theme";

/**
 * General activity guidance linked from "Dos and Don'ts" on 14-WB01.
 */
export function WorkoutGuidelinesScreen({ navigation }) {
  return (
    <ScreenBackground>
      <ScreenHeader title="Dos and Don'ts" onBack={() => navigation.goBack()} />

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 36 }}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={[
            {
              marginBottom: 16,
              borderRadius: 16,
              padding: 18,
            },
            CARD_SURFACE,
            SHADOWS.card,
          ]}
        >
          <View
            style={{
              marginBottom: 12,
              flexDirection: "row",
              alignItems: "center",
            }}
          >
            <Ionicons name="checkmark-circle" size={22} color="#16A34A" />
            <Text
              style={{
                marginLeft: 8,
                fontSize: 17,
                fontWeight: "800",
                color: COLORS.navy,
              }}
            >
              Dos
            </Text>
          </View>
          <View style={{ gap: 10 }}>
            {WORKOUT_DOS_AND_DONTS.dos.map((item, idx) => (
              <Text
                key={idx}
                style={{ fontSize: 14, lineHeight: 21, color: COLORS.slate }}
              >
                • {item}
              </Text>
            ))}
          </View>
        </View>

        <View
          style={[
            {
              borderRadius: 16,
              padding: 18,
            },
            CARD_SURFACE,
            SHADOWS.card,
          ]}
        >
          <View
            style={{
              marginBottom: 12,
              flexDirection: "row",
              alignItems: "center",
            }}
          >
            <Ionicons name="close-circle" size={22} color="#DC2626" />
            <Text
              style={{
                marginLeft: 8,
                fontSize: 17,
                fontWeight: "800",
                color: "#991B1B",
              }}
            >
              Don'ts
            </Text>
          </View>
          <View style={{ gap: 10 }}>
            {WORKOUT_DOS_AND_DONTS.donts.map((item, idx) => (
              <Text
                key={idx}
                style={{ fontSize: 14, lineHeight: 21, color: COLORS.slate }}
              >
                • {item}
              </Text>
            ))}
          </View>
        </View>
      </ScrollView>
    </ScreenBackground>
  );
}
