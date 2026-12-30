import React from "react";
import { Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { BottomNavBar } from "../../components/BottomNavBar";
import { GradientButton } from "../../components/GradientButton";
import { ScreenBackground } from "../../components/ScreenBackground";
import { ScreenHeader } from "../../components/ScreenHeader";
import { useAppContext } from "../../context/AppContext";
import { useNavLoading } from "../../hooks/useNavLoading";
import { getRoleLabel } from "../../utils/roleAccess";
import { CARD_SURFACE, COLORS, SHADOWS } from "../../utils/theme";

/**
 * Placeholder peer-matching screen linked from the persistent BottomNavBar ("Find a buddy").
 */
export function FindBuddyScreen({ navigation }) {
  const { navigatingKey, navigateWithLoading } = useNavLoading(navigation);
  const { user } = useAppContext();

  return (
    <ScreenBackground edges={["top"]}>
      <ScreenHeader title="Find a buddy" onBack={() => navigation.goBack()} />

      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          paddingHorizontal: 24,
        }}
      >
        <View
          style={[
            {
              width: "100%",
              alignItems: "center",
              borderRadius: 20,
              padding: 26,
            },
            CARD_SURFACE,
            SHADOWS.card,
          ]}
        >
          <View
            style={{
              width: 60,
              height: 60,
              borderRadius: 30,
              backgroundColor: "#EDF3FF",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Ionicons name="people-outline" size={30} color={COLORS.navy} />
          </View>
          <View
            style={{
              marginTop: 14,
              borderRadius: 999,
              backgroundColor: "#E0E7FF",
              paddingHorizontal: 12,
              paddingVertical: 4,
            }}
          >
            <Text
              style={{
                fontSize: 10.5,
                fontWeight: "800",
                letterSpacing: 0.8,
                color: COLORS.navy,
              }}
            >
              COMING SOON
            </Text>
          </View>
          <Text
            style={{
              marginTop: 10,
              fontSize: 19,
              fontWeight: "800",
              color: COLORS.navy,
            }}
          >
            Transplant Workout Buddies
          </Text>
          <Text
            style={{
              marginTop: 8,
              textAlign: "center",
              fontSize: 13.5,
              lineHeight: 21,
              color: COLORS.muted,
            }}
          >
            Connect with fellow {getRoleLabel(user?.role).toLowerCase()}s at a
            similar recovery stage. Community matching will be enabled in a
            future phase.
          </Text>
          <GradientButton
            title="Go to Workout Buddy"
            loadingTitle="Opening..."
            loading={navigatingKey === "WorkoutMenu"}
            variant="navySolid"
            onPress={() =>
              navigateWithLoading("WorkoutMenu", () =>
                navigation.navigate("WorkoutMenu"),
              )
            }
            style={{ marginTop: 22, width: "100%" }}
          />
        </View>
      </View>

      <BottomNavBar navigation={navigation} activeRoute="FindBuddy" />
    </ScreenBackground>
  );
}
