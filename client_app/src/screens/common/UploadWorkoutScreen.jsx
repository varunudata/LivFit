import React, { useState } from "react";
import { ScrollView, Text, TextInput, View } from "react-native";
import { BottomNavBar } from "../../components/BottomNavBar";
import { GradientButton } from "../../components/GradientButton";
import { ScreenBackground } from "../../components/ScreenBackground";
import { ScreenHeader } from "../../components/ScreenHeader";
import { useAppContext } from "../../context/AppContext";
import { CARD_SURFACE, COLORS, INPUT_STYLE, SHADOWS } from "../../utils/theme";

/**
 * Quick manual workout log screen linked from the persistent BottomNavBar ("Upload workout").
 */
export function UploadWorkoutScreen({ navigation }) {
  const { logCompletedWorkout } = useAppContext();
  const [title, setTitle] = useState("");
  const [minutes, setMinutes] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit() {
    const mins = Number(minutes);
    if (!title.trim() || !Number.isFinite(mins) || mins <= 0) {
      setError("Enter a workout title and positive duration in minutes.");
      return;
    }

    setError("");
    logCompletedWorkout({
      id: `custom-${Date.now()}`,
      title: title.trim(),
      category: "UPPER_BODY",
      durationMinutes: Math.round(mins),
      estimatedCalories: Math.round(mins * 6),
      exercises: 1,
      sets: 1,
      intensity: "EASY",
    });
    setSubmitted(true);
    setTitle("");
    setMinutes("");
  }

  return (
    <ScreenBackground edges={["top"]}>
      <ScreenHeader title="Upload workout" onBack={() => navigation.goBack()} />

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 28 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View
          style={[
            {
              borderRadius: 18,
              padding: 18,
            },
            CARD_SURFACE,
            SHADOWS.card,
          ]}
        >
          <Text style={{ fontSize: 16, fontWeight: "800", color: COLORS.navy }}>
            Log a completed session
          </Text>
          <Text
            style={{
              marginTop: 6,
              fontSize: 13,
              lineHeight: 20,
              color: COLORS.muted,
            }}
          >
            Record an offline workout here. Video uploads will connect in Phase
            4.
          </Text>

          <TextInput
            value={title}
            onChangeText={(t) => {
              setTitle(t);
              setSubmitted(false);
              if (error) setError("");
            }}
            placeholder="Workout name (e.g., Morning walk)"
            placeholderTextColor="#94A3B8"
            style={[
              {
                marginTop: 16,
                height: 46,
                borderRadius: 12,
                borderWidth: 1,
                borderColor: COLORS.inputBorder,
                backgroundColor: "#FFFFFF",
                paddingHorizontal: 14,
                fontSize: 14,
                color: COLORS.ink,
              },
              INPUT_STYLE,
            ]}
          />

          <TextInput
            value={minutes}
            onChangeText={(t) => {
              setMinutes(t);
              setSubmitted(false);
              if (error) setError("");
            }}
            keyboardType="number-pad"
            placeholder="Duration in minutes (e.g., 20)"
            placeholderTextColor="#94A3B8"
            style={[
              {
                marginTop: 12,
                height: 46,
                borderRadius: 12,
                borderWidth: 1,
                borderColor: COLORS.inputBorder,
                backgroundColor: "#FFFFFF",
                paddingHorizontal: 14,
                fontSize: 14,
                color: COLORS.ink,
              },
              INPUT_STYLE,
            ]}
          />

          {error ? (
            <Text style={{ marginTop: 8, fontSize: 12.5, color: "#DC2626" }}>
              {error}
            </Text>
          ) : null}

          {submitted ? (
            <View
              style={{
                marginTop: 12,
                borderRadius: 12,
                backgroundColor: "#ECFDF5",
                paddingHorizontal: 14,
                paddingVertical: 10,
              }}
            >
              <Text
                style={{ fontSize: 13, fontWeight: "700", color: "#047857" }}
              >
                Workout added to your progress log!
              </Text>
            </View>
          ) : null}

          <GradientButton
            title="Log workout"
            variant="black"
            onPress={handleSubmit}
            style={{ marginTop: 16 }}
          />

          <GradientButton
            title="View progress"
            variant="navySolid"
            onPress={() => navigation.navigate("WorkoutProgress")}
            style={{ marginTop: 12 }}
          />
        </View>
      </ScrollView>

      <BottomNavBar navigation={navigation} activeRoute="UploadWorkout" />
    </ScreenBackground>
  );
}
