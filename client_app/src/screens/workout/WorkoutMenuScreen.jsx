import React from "react";
import { Pressable, Text, View } from "react-native";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { BottomNavBar } from "../../components/BottomNavBar";
import { BrandLogo } from "../../components/BrandLogo";
import { GradientButton } from "../../components/GradientButton";
import { ScreenBackground } from "../../components/ScreenBackground";
import { useNavLoading } from "../../hooks/useNavLoading";
import { COLORS, SERIF_FONT } from "../../utils/theme";

/**
 * 14-WB01 — Workout Buddy Menu screen.
 */
export function WorkoutMenuScreen({ navigation }) {
  const { navigatingKey, navigateWithLoading } = useNavLoading(navigation);

  return (
    <ScreenBackground edges={["top"]}>
      <View style={{ paddingHorizontal: 16, paddingTop: 8 }}>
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

      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          paddingHorizontal: 28,
          paddingBottom: 24,
        }}
      >
        <BrandLogo variant="dark" size="sm" />

        <Text
          style={{
            marginTop: 36,
            fontSize: 32,
            color: COLORS.ink,
            fontFamily: SERIF_FONT,
          }}
        >
          Workout Buddy
        </Text>

        <View style={{ marginTop: 30, width: "100%", gap: 18 }}>
          <GradientButton
            title="Start Workout"
            variant="workoutCard"
            loading={navigatingKey === "WorkoutLibrary"}
            disabled={Boolean(navigatingKey && navigatingKey !== "WorkoutLibrary")}
            icon={
              <MaterialCommunityIcons
                name="dumbbell"
                size={28}
                color="#475569"
              />
            }
            onPress={() =>
              navigateWithLoading("WorkoutLibrary", () =>
                navigation.navigate("WorkoutLibrary"),
              )
            }
          />

          <GradientButton
            title="Checklist"
            variant="workoutCard"
            loading={navigatingKey === "WorkoutChecklist"}
            disabled={Boolean(navigatingKey && navigatingKey !== "WorkoutChecklist")}
            icon={
              <MaterialCommunityIcons
                name="clipboard-check-outline"
                size={28}
                color="#475569"
              />
            }
            onPress={() =>
              navigateWithLoading("WorkoutChecklist", () =>
                navigation.navigate("WorkoutChecklist"),
              )
            }
          />

          <GradientButton
            title="Dos and Don'ts"
            variant="workoutCard"
            loading={navigatingKey === "WorkoutGuidelines"}
            disabled={Boolean(navigatingKey && navigatingKey !== "WorkoutGuidelines")}
            icon={
              <MaterialCommunityIcons
                name="bookshelf"
                size={28}
                color="#475569"
              />
            }
            onPress={() =>
              navigateWithLoading("WorkoutGuidelines", () =>
                navigation.navigate("WorkoutGuidelines"),
              )
            }
          />
        </View>
      </View>

      <BottomNavBar navigation={navigation} activeRoute="HomeDashboard" />
    </ScreenBackground>
  );
}
