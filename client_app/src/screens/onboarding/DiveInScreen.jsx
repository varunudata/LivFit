import React from "react";
import { Pressable, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { BottomNavBar } from "../../components/BottomNavBar";
import { GradientButton } from "../../components/GradientButton";
import { ScreenBackground } from "../../components/ScreenBackground";
import { useNavLoading } from "../../hooks/useNavLoading";
import { COLORS } from "../../utils/theme";

/**
 * 08-ONB03 — Dive in (updated) hub screen.
 */
export function DiveInScreen({ navigation }) {
  const { navigatingKey, navigateWithLoading } = useNavLoading(navigation);

  return (
    <ScreenBackground edges={["top"]}>
      <View style={{ paddingHorizontal: 16, paddingTop: 8 }}>
        <Pressable
          onPress={() => navigation.goBack()}
          accessibilityLabel="Back to dashboard"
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

      <View style={{ flex: 1, paddingHorizontal: 24, paddingTop: 10 }}>
        <Text
          style={{
            marginBottom: 28,
            textAlign: "center",
            fontSize: 32,
            fontWeight: "800",
            color: COLORS.navy,
          }}
        >
          Dive in
        </Text>

        <View style={{ gap: 18 }}>
          <GradientButton
            title="Workout buddy"
            variant="navySolid"
            loading={navigatingKey === "WorkoutMenu"}
            disabled={Boolean(navigatingKey && navigatingKey !== "WorkoutMenu")}
            onPress={() =>
              navigateWithLoading("WorkoutMenu", () =>
                navigation.navigate("WorkoutMenu"),
              )
            }
          />

          <GradientButton
            title="Diet tracker"
            variant="navySolid"
            loading={navigatingKey === "DietMenu"}
            disabled={Boolean(navigatingKey && navigatingKey !== "DietMenu")}
            onPress={() =>
              navigateWithLoading("DietMenu", () =>
                navigation.navigate("DietMenu"),
              )
            }
          />

          <GradientButton
            title="Transplant care"
            subtitle="Coming soon"
            variant="disabled"
          />

          <GradientButton
            title="Wellness"
            subtitle="Coming soon"
            variant="disabled"
          />
        </View>
      </View>

      <BottomNavBar navigation={navigation} activeRoute="HomeDashboard" />
    </ScreenBackground>
  );
}
