import React from "react";
import { Pressable, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { BrandLogo } from "../../components/BrandLogo";
import { GradientButton } from "../../components/GradientButton";
import { ScreenBackground } from "../../components/ScreenBackground";
import { useAppContext } from "../../context/AppContext";
import { ROLES } from "../../utils/roleAccess";
import { COLORS } from "../../utils/theme";

/**
 * 06-ONB01 — Choose role (DONOR or RECIPIENT).
 */
export function ChooseRoleScreen({ navigation }) {
  const { selectRole, logout } = useAppContext();

  function handleBack() {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      logout();
    }
  }

  return (
    <ScreenBackground style={{ paddingHorizontal: 32 }}>
      <View style={{ alignItems: "flex-end", paddingTop: 8 }}>
        <Pressable
          onPress={handleBack}
          accessibilityLabel="Back"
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
          paddingBottom: 24,
        }}
      >
        <Text
          style={{
            fontSize: 30,
            fontWeight: "400",
            letterSpacing: 3.5,
            color: COLORS.slate,
          }}
        >
          WELCOME
        </Text>
        <Text
          style={{
            marginTop: 22,
            fontSize: 16,
            fontWeight: "500",
            color: "#334155",
          }}
        >
          Are you a
        </Text>

        <View style={{ marginTop: 18, width: "100%", maxWidth: 292 }}>
          <GradientButton
            title="DONOR"
            variant="navyGradient"
            onPress={() => selectRole(ROLES.DONOR)}
          />

          <Text
            style={{
              marginVertical: 16,
              textAlign: "center",
              fontSize: 16,
              fontWeight: "500",
              color: "#334155",
            }}
          >
            or a
          </Text>

          <GradientButton
            title="RECIPIENT"
            variant="black"
            onPress={() => selectRole(ROLES.RECIPIENT)}
          />
        </View>
      </View>

      <View style={{ alignItems: "center", paddingBottom: 32 }}>
        <BrandLogo variant="dark" size="sm" />
      </View>
    </ScreenBackground>
  );
}
