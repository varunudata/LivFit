import React, { useEffect, useRef, useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { GradientButton } from "../../components/GradientButton";
import { LoadingTouchable } from "../../components/LoadingTouchable";
import { ScreenBackground } from "../../components/ScreenBackground";
import { useAppContext } from "../../context/AppContext";
import { useNavLoading } from "../../hooks/useNavLoading";
import { COLORS, INPUT_STYLE } from "../../utils/theme";
import { otpSchema } from "../../validators/auth.validator";

/**
 * 04-AUTH04 — Verify code screen (6-digit OTP).
 */
export function VerifyCodeScreen({ navigation }) {
  const { pendingVerification } = useAppContext();
  const { navigatingKey, navigateWithLoading } = useNavLoading(navigation);
  const [digits, setDigits] = useState(["", "", "", "", "", ""]);
  const [focusedIndex, setFocusedIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(30);
  const [error, setError] = useState("");
  const inputRefs = useRef([]);

  useEffect(() => {
    if (secondsLeft <= 0) return undefined;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [secondsLeft]);

  function handleChangeDigit(index, text) {
    const cleaned = text.replace(/\D/g, "");
    setError("");

    if (cleaned.length > 1) {
      const next = [...digits];
      for (let i = 0; i < 6 && i < cleaned.length; i += 1) {
        next[i] = cleaned[i];
      }
      setDigits(next);
      inputRefs.current[Math.min(5, cleaned.length)]?.focus();
      return;
    }

    const next = [...digits];
    next[index] = cleaned;
    setDigits(next);
    if (cleaned && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  }

  function handleKeyPress(index, e) {
    if (e.nativeEvent.key === "Backspace" && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  }

  function handleVerify() {
    const code = digits.join("");
    const parsed = otpSchema.safeParse({ code });
    if (!parsed.success) {
      setError(parsed.error.flatten().fieldErrors.code?.[0] || "Invalid code");
      return;
    }
    setError("");
    navigateWithLoading("Verified", () => navigation.navigate("Verified"));
  }

  const maskedTarget = pendingVerification?.maskedTarget || "a•••@gmail.com";

  return (
    <ScreenBackground style={{ paddingHorizontal: 24, paddingTop: 92 }}>
      <View>
        <Text
          style={{
            textAlign: "center",
            fontSize: 32,
            fontWeight: "800",
            color: COLORS.navy,
          }}
        >
          Enter your code
        </Text>
        <Text
          style={{
            marginTop: 12,
            textAlign: "center",
            fontSize: 15,
            color: COLORS.ink,
          }}
        >
          We sent a 6-digit code to {maskedTarget}
        </Text>

        <View
          style={{
            marginTop: 26,
            flexDirection: "row",
            justifyContent: "space-between",
            gap: 8,
          }}
        >
          {digits.map((digit, index) => (
            <TextInput
              key={index}
              ref={(el) => {
                inputRefs.current[index] = el;
              }}
              value={digit}
              onFocus={() => setFocusedIndex(index)}
              onChangeText={(t) => handleChangeDigit(index, t)}
              onKeyPress={(e) => handleKeyPress(index, e)}
              keyboardType="number-pad"
              maxLength={6}
              textAlign="center"
              style={[
                {
                  flex: 1,
                  height: 60,
                  borderRadius: 12,
                  borderWidth: focusedIndex === index ? 2 : 1,
                  borderColor:
                    focusedIndex === index ? COLORS.navy : COLORS.inputBorder,
                  backgroundColor: "#FFFFFF",
                  fontSize: 22,
                  fontWeight: "700",
                  color: COLORS.ink,
                },
                INPUT_STYLE,
              ]}
            />
          ))}
        </View>

        {error ? (
          <Text
            style={{
              marginTop: 10,
              textAlign: "center",
              fontSize: 13,
              fontWeight: "600",
              color: "#DC2626",
            }}
          >
            {error}
          </Text>
        ) : null}

        <View style={{ marginTop: 16, alignItems: "center" }}>
          {secondsLeft > 0 ? (
            <Text style={{ fontSize: 13, color: COLORS.ink }}>
              Resend code in 0:{String(secondsLeft).padStart(2, "0")}
            </Text>
          ) : (
            <LoadingTouchable
              spinnerColor={COLORS.link}
              onPress={() => {
                setSecondsLeft(30);
                setError("");
              }}
            >
              <Text style={{ fontSize: 13, fontWeight: "700", color: COLORS.link }}>
                Resend code
              </Text>
            </LoadingTouchable>
          )}
        </View>

        <GradientButton
          title="Verify and log in"
          loadingTitle="Verifying..."
          loading={navigatingKey === "Verified"}
          variant="black"
          onPress={handleVerify}
          style={{ marginTop: 22 }}
        />

        <Pressable
          onPress={() => navigation.goBack()}
          style={{ marginTop: 20, alignItems: "center", paddingVertical: 8 }}
        >
          <Text style={{ fontSize: 15, fontWeight: "500", color: COLORS.link }}>
            Change email or phone
          </Text>
        </Pressable>
      </View>
    </ScreenBackground>
  );
}
