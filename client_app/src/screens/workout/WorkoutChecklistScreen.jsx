import React from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { GradientButton } from "../../components/GradientButton";
import { ScreenBackground } from "../../components/ScreenBackground";
import { ScreenHeader } from "../../components/ScreenHeader";
import { useAppContext } from "../../context/AppContext";
import { useNavLoading } from "../../hooks/useNavLoading";
import { CARD_SURFACE, COLORS, SHADOWS } from "../../utils/theme";

/**
 * Interactive pre-workout safety checklist linked from 14-WB01.
 */
export function WorkoutChecklistScreen({ navigation }) {
  const { navigatingKey, navigateWithLoading } = useNavLoading(navigation);
  const { checklist, toggleChecklistItem } = useAppContext();
  const completedCount = checklist.filter((c) => c.checked).length;

  return (
    <ScreenBackground>
      <ScreenHeader title="Checklist" onBack={() => navigation.goBack()} />

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 36 }}
        showsVerticalScrollIndicator={false}
      >
        <View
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
          <Text style={{ fontSize: 15, fontWeight: "800", color: COLORS.navy }}>
            Pre-workout readiness ({completedCount} of {checklist.length})
          </Text>
          <Text style={{ marginTop: 4, fontSize: 13, color: COLORS.muted }}>
            Review each item before starting your guided exercise session.
          </Text>
        </View>

        <View style={{ gap: 10 }}>
          {checklist.map((item) => (
            <Pressable
              key={item.id}
              onPress={() => toggleChecklistItem(item.id)}
              style={[
                {
                  flexDirection: "row",
                  alignItems: "center",
                  borderRadius: 16,
                  padding: 16,
                },
                CARD_SURFACE,
                SHADOWS.card,
              ]}
            >
              <View
                style={{
                  marginRight: 12,
                  width: 24,
                  height: 24,
                  borderRadius: 8,
                  borderWidth: 1.5,
                  borderColor: item.checked ? COLORS.navy : "#94A3B8",
                  backgroundColor: item.checked ? COLORS.navy : "#FFFFFF",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {item.checked ? (
                  <Ionicons name="checkmark" size={16} color="#FFFFFF" />
                ) : null}
              </View>
              <Text
                style={{
                  flex: 1,
                  fontSize: 14,
                  lineHeight: 20,
                  fontWeight: item.checked ? "700" : "400",
                  color: item.checked ? COLORS.navy : COLORS.slate,
                }}
              >
                {item.label}
              </Text>
            </Pressable>
          ))}
        </View>

        <GradientButton
          title="Start Workout"
          loadingTitle="Opening..."
          loading={navigatingKey === "WorkoutLibrary"}
          variant="navySolid"
          onPress={() =>
            navigateWithLoading("WorkoutLibrary", () =>
              navigation.navigate("WorkoutLibrary"),
            )
          }
          style={{ marginTop: 24 }}
        />
      </ScrollView>
    </ScreenBackground>
  );
}
