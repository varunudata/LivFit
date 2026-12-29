import React from "react";
import { Text, View } from "react-native";
import { GradientButton } from "../../components/GradientButton";
import { ScreenBackground } from "../../components/ScreenBackground";
import { useAppContext } from "../../context/AppContext";
import { COLORS } from "../../utils/theme";

/**
 * 05-AUTH05 — Verified confirmation screen.
 */
export function VerifiedScreen() {
  const { completeVerification } = useAppContext();

  function handleContinue() {
    completeVerification();
  }

  return (
    <ScreenBackground
      style={{
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 24,
      }}
    >
      <View style={{ width: "100%", alignItems: "center", marginBottom: 72 }}>
        <Text
          style={{
            textAlign: "center",
            fontSize: 32,
            fontWeight: "800",
            color: COLORS.navy,
          }}
        >
          ✓ Account verified
        </Text>
        <Text
          style={{
            marginTop: 14,
            maxWidth: 320,
            textAlign: "center",
            fontSize: 15.5,
            lineHeight: 23,
            color: COLORS.ink,
          }}
        >
          You're logged in. Next, tell us if you are a donor or recipient.
        </Text>

        <GradientButton
          title="Continue"
          variant="black"
          onPress={handleContinue}
          style={{ marginTop: 28, width: "100%" }}
        />
      </View>
    </ScreenBackground>
  );
}
