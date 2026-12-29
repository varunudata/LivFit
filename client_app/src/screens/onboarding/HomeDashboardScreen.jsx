import React from "react";
import { Image, Pressable, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { BottomNavBar } from "../../components/BottomNavBar";
import { GradientButton } from "../../components/GradientButton";
import { ScreenBackground } from "../../components/ScreenBackground";
import { useAppContext } from "../../context/AppContext";
import { APP_IMAGES } from "../../utils/assets";
import { getRoleLabel } from "../../utils/roleAccess";
import { COLORS, SCRIPT_FONT, SHADOWS } from "../../utils/theme";

/**
 * 07-ONB02 — Home dashboard screen (Donor & Recipient entry point).
 */
export function HomeDashboardScreen({ navigation }) {
  const { user, logout } = useAppContext();
  const displayName = (user?.fullName || "USER").toUpperCase();
  const roleLabel = getRoleLabel(user?.role);

  return (
    <ScreenBackground edges={["top"]}>
      <View
        style={{
          alignItems: "flex-end",
          paddingHorizontal: 20,
          paddingTop: 8,
        }}
      >
        <Pressable
          onPress={logout}
          accessibilityLabel="Sign out"
          style={{
            width: 38,
            height: 38,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Ionicons name="chevron-back" size={24} color="#64748B" />
        </Pressable>
      </View>

      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          paddingHorizontal: 32,
          paddingBottom: 16,
        }}
      >
        <Text
          style={{
            fontSize: 54,
            color: COLORS.ink,
            fontFamily: SCRIPT_FONT,
            fontStyle: "italic",
          }}
        >
          Hello!
        </Text>

        <Pressable
          onPress={() => navigation.navigate("EditProfile")}
          style={{ marginTop: 12, alignItems: "center" }}
        >
          <View
            style={[
              {
                width: 96,
                height: 96,
                borderRadius: 48,
                borderWidth: 3,
                borderColor: "#FFFFFF",
                overflow: "hidden",
                backgroundColor: "#E2E8F0",
              },
              SHADOWS.card,
            ]}
          >
            <Image
              source={APP_IMAGES.avatar}
              style={{ width: "100%", height: "100%" }}
              resizeMode="cover"
            />
          </View>
          <Text
            style={{
              marginTop: 12,
              fontSize: 14,
              fontWeight: "600",
              letterSpacing: 2,
              color: "#334155",
            }}
          >
            {displayName}
          </Text>
          <View
            style={{
              marginTop: 6,
              borderRadius: 999,
              backgroundColor: "rgba(11, 53, 117, 0.08)",
              paddingHorizontal: 10,
              paddingVertical: 3,
            }}
          >
            <Text
              style={{
                fontSize: 10,
                fontWeight: "700",
                letterSpacing: 1.2,
                color: COLORS.navy,
                textTransform: "uppercase",
              }}
            >
              {roleLabel}
            </Text>
          </View>
        </Pressable>

        <Text
          style={{
            marginTop: 24,
            fontSize: 21,
            fontWeight: "500",
            letterSpacing: 3.5,
            color: COLORS.slate,
          }}
        >
          DASHBOARD
        </Text>

        <View style={{ marginTop: 24, width: "100%", gap: 20 }}>
          <GradientButton
            title="SETUP"
            variant="skyCard"
            icon={<Ionicons name="settings-outline" size={30} color="#475569" />}
            onPress={() => navigation.navigate("EditProfile")}
          />

          <GradientButton
            title="DIVE IN"
            variant="skyCard"
            icon={<Ionicons name="play-circle-outline" size={32} color="#475569" />}
            onPress={() => navigation.navigate("DiveIn")}
          />
        </View>
      </View>

      <BottomNavBar navigation={navigation} activeRoute="HomeDashboard" />
    </ScreenBackground>
  );
}
