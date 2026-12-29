import React from "react";
import { Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import { BrandLogo } from "../../components/BrandLogo";
import { GradientButton } from "../../components/GradientButton";
import { useNavLoading } from "../../hooks/useNavLoading";
import { CANVAS_GRADIENT, COLORS } from "../../utils/theme";

/**
 * 01-AUTH01 — Welcome screen.
 */
export function WelcomeScreen({ navigation }) {
  const { navigatingKey, navigateWithLoading } = useNavLoading(navigation);

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.canvasTop }}>
      <StatusBar style="light" />
      <LinearGradient
        colors={[COLORS.navyHeroTop, COLORS.navyHeroMid, COLORS.navyHeroBottom]}
        style={{
          flex: 0.43,
          alignItems: "center",
          justifyContent: "center",
          paddingHorizontal: 24,
        }}
      >
        <SafeAreaView
          edges={["top"]}
          style={{ alignItems: "center", justifyContent: "center" }}
        >
          <BrandLogo variant="light" size="lg" />
        </SafeAreaView>
      </LinearGradient>

      <LinearGradient
        colors={CANVAS_GRADIENT}
        locations={[0, 0.5, 1]}
        style={{ flex: 0.57 }}
      >
        <SafeAreaView
          edges={["bottom"]}
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            paddingHorizontal: 28,
            paddingBottom: 24,
          }}
        >
          <Text
            style={{
              fontSize: 27,
              fontWeight: "500",
              letterSpacing: 3.5,
              color: COLORS.slate,
            }}
          >
            WELCOME
          </Text>
          <Text
            style={{
              marginTop: 14,
              textAlign: "center",
              fontSize: 12,
              fontWeight: "500",
              letterSpacing: 0.9,
              color: COLORS.muted,
            }}
          >
            YOUR FITNESS JOURNEY STARTS TODAY
          </Text>

          <View style={{ marginTop: 34, width: "100%", maxWidth: 268, gap: 16 }}>
            <GradientButton
              title="LOGIN"
              variant="navyGradient"
              loading={navigatingKey === "Login"}
              disabled={Boolean(navigatingKey && navigatingKey !== "Login")}
              onPress={() =>
                navigateWithLoading("Login", () => navigation.navigate("Login"))
              }
            />
            <GradientButton
              title="SIGN UP"
              variant="black"
              loading={navigatingKey === "SignUp"}
              disabled={Boolean(navigatingKey && navigatingKey !== "SignUp")}
              onPress={() =>
                navigateWithLoading("SignUp", () =>
                  navigation.navigate("SignUp"),
                )
              }
            />
          </View>
        </SafeAreaView>
      </LinearGradient>
    </View>
  );
}
