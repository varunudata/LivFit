import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import { AntDesign, Ionicons } from "@expo/vector-icons";
import { BrandLogo } from "../../components/BrandLogo";
import { GradientButton } from "../../components/GradientButton";
import { LoadingTouchable } from "../../components/LoadingTouchable";
import { useAppContext } from "../../context/AppContext";
import { useNavLoading } from "../../hooks/useNavLoading";
import { extractApiErrorMessage } from "../../services/api";
import {
  CANVAS_GRADIENT,
  CARD_SURFACE,
  COLORS,
  INPUT_STYLE,
  SERIF_FONT,
  SHADOWS,
} from "../../utils/theme";
import { loginSchema } from "../../validators/auth.validator";

/**
 * 02-AUTH02 — Log in screen.
 */
export function LoginScreen({ navigation }) {
  const { login } = useAppContext();
  const { navigatingKey, navigateWithLoading } = useNavLoading(navigation);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [forgotVisible, setForgotVisible] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetSent, setResetSent] = useState(false);
  const [resetting, setResetting] = useState(false);

  async function handleLogin() {
    setServerError("");
    const parsed = loginSchema.safeParse({ email, password, rememberMe });
    if (!parsed.success) {
      const fieldErrors = parsed.error.flatten().fieldErrors;
      setErrors({
        email: fieldErrors.email?.[0],
        password: fieldErrors.password?.[0],
      });
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      await login(parsed.data);
    } catch (err) {
      setServerError(
        extractApiErrorMessage(err, "Invalid email or password."),
      );
    } finally {
      setSubmitting(false);
    }
  }

  function handleGooglePress() {
    setServerError(
      "Google OAuth is not configured yet. Please sign in with your email and password.",
    );
  }

  function handleSendReset() {
    if (!resetEmail.trim() || !resetEmail.includes("@") || resetting) return;
    setResetting(true);
    setTimeout(() => {
      setResetting(false);
      setResetSent(true);
    }, 300);
  }

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.canvasTop }}>
      <StatusBar style="light" />
      <LinearGradient
        colors={[COLORS.navyHeroTop, COLORS.navyHeroMid, COLORS.navyHeroBottom]}
        style={{ paddingBottom: 28, paddingTop: 12 }}
      >
        <SafeAreaView
          edges={["top"]}
          style={{ alignItems: "center", paddingTop: 16 }}
        >
          <BrandLogo variant="light" size="md" />
        </SafeAreaView>
      </LinearGradient>

      <LinearGradient
        colors={CANVAS_GRADIENT}
        locations={[0, 0.45, 1]}
        style={{ flex: 1 }}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={{ flex: 1 }}
        >
          <ScrollView
            contentContainerStyle={{
              flexGrow: 1,
              paddingHorizontal: 28,
              paddingTop: 28,
              paddingBottom: 34,
            }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <Text
              style={{
                textAlign: "center",
                fontSize: 19,
                fontWeight: "600",
                letterSpacing: 1.1,
                color: COLORS.slate,
              }}
            >
              SIGN IN TO YOUR ACCOUNT
            </Text>
            <Text
              style={{
                marginTop: 6,
                textAlign: "center",
                fontSize: 14,
                color: "#334155",
                fontFamily: SERIF_FONT,
              }}
            >
              Enter your email and password to log in
            </Text>

            <LoadingTouchable
              activeOpacity={0.86}
              spinnerColor={COLORS.navy}
              onPress={handleGooglePress}
              style={[
                {
                  marginTop: 24,
                  height: 52,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: 12,
                },
                CARD_SURFACE,
                SHADOWS.card,
              ]}
            >
              <AntDesign name="google" size={20} color="#EA4335" />
              <Text
                style={{
                  marginLeft: 12,
                  fontSize: 15,
                  fontWeight: "600",
                  color: "#334155",
                }}
              >
                Continue with Google
              </Text>
            </LoadingTouchable>

            <View
              style={{
                marginVertical: 20,
                flexDirection: "row",
                alignItems: "center",
              }}
            >
              <View style={{ height: 1, flex: 1, backgroundColor: "#DCE4F2" }} />
              <Text
                style={{
                  marginHorizontal: 14,
                  fontSize: 13,
                  color: COLORS.muted,
                }}
              >
                or login with
              </Text>
              <View style={{ height: 1, flex: 1, backgroundColor: "#DCE4F2" }} />
            </View>

            <View style={{ gap: 14 }}>
              <View>
                <TextInput
                  value={email}
                  onChangeText={(text) => {
                    setEmail(text);
                    if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
                  }}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                  placeholder="xxxxxxx@gmail.com"
                  placeholderTextColor="#94A3B8"
                  style={[
                    {
                      height: 52,
                      borderRadius: 12,
                      paddingHorizontal: 16,
                      fontSize: 15,
                      color: COLORS.ink,
                    },
                    CARD_SURFACE,
                    INPUT_STYLE,
                    SHADOWS.card,
                  ]}
                />
                {errors.email ? (
                  <Text style={{ marginTop: 4, fontSize: 12, color: "#DC2626" }}>
                    {errors.email}
                  </Text>
                ) : null}
              </View>

              <View>
                <View
                  style={[
                    {
                      height: 52,
                      flexDirection: "row",
                      alignItems: "center",
                      borderRadius: 12,
                      paddingHorizontal: 16,
                    },
                    CARD_SURFACE,
                    SHADOWS.card,
                  ]}
                >
                  <TextInput
                    value={password}
                    onChangeText={(text) => {
                      setPassword(text);
                      if (errors.password)
                        setErrors((p) => ({ ...p, password: undefined }));
                    }}
                    secureTextEntry={!showPassword}
                    placeholder="••••••••"
                    placeholderTextColor="#94A3B8"
                    style={[
                      { flex: 1, height: 52, fontSize: 15, color: COLORS.ink },
                      INPUT_STYLE,
                    ]}
                  />
                  <Pressable
                    onPress={() => setShowPassword((prev) => !prev)}
                    accessibilityLabel={showPassword ? "Hide password" : "Show password"}
                    style={{ paddingLeft: 10 }}
                  >
                    <Ionicons
                      name={showPassword ? "eye-outline" : "eye-off-outline"}
                      size={20}
                      color="#64748B"
                    />
                  </Pressable>
                </View>
                {errors.password ? (
                  <Text style={{ marginTop: 4, fontSize: 12, color: "#DC2626" }}>
                    {errors.password}
                  </Text>
                ) : null}
              </View>
            </View>

            <View
              style={{
                marginTop: 16,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <Pressable
                onPress={() => setRememberMe((prev) => !prev)}
                style={{ flexDirection: "row", alignItems: "center" }}
              >
                <View
                  style={{
                    marginRight: 8,
                    width: 18,
                    height: 18,
                    borderRadius: 4,
                    borderWidth: 1.5,
                    borderColor: rememberMe ? COLORS.navy : "#64748B",
                    backgroundColor: rememberMe ? COLORS.navy : "#FFFFFF",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {rememberMe ? (
                    <Ionicons name="checkmark" size={12} color="#FFFFFF" />
                  ) : null}
                </View>
                <Text style={{ fontSize: 13, color: COLORS.muted }}>Remember me</Text>
              </Pressable>

              <Pressable
                onPress={() => {
                  setResetEmail(email);
                  setResetSent(false);
                  setForgotVisible(true);
                }}
              >
                <Text style={{ fontSize: 13, fontWeight: "600", color: "#3B82F6" }}>
                  Forgot password?
                </Text>
              </Pressable>
            </View>

            {serverError ? (
              <View
                style={{
                  marginTop: 14,
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: "#FECACA",
                  backgroundColor: "#FEF2F2",
                  paddingHorizontal: 14,
                  paddingVertical: 10,
                }}
              >
                <Text style={{ fontSize: 12.5, color: "#B91C1C", textAlign: "center" }}>
                  {serverError}
                </Text>
              </View>
            ) : null}

            <GradientButton
              title="Log In"
              loadingTitle="Signing in..."
              variant="black"
              loading={submitting}
              onPress={handleLogin}
              style={{ marginTop: 22 }}
            />

            <View
              style={{
                marginTop: 24,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={{ fontSize: 13, color: COLORS.muted }}>
                Don't have an account?{" "}
              </Text>
              <LoadingTouchable
                spinnerColor="#3B82F6"
                loading={navigatingKey === "SignUp"}
                onPress={() =>
                  navigateWithLoading("SignUp", () =>
                    navigation.navigate("SignUp"),
                  )
                }
              >
                <Text style={{ fontSize: 13, fontWeight: "700", color: "#3B82F6" }}>
                  Sign Up
                </Text>
              </LoadingTouchable>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </LinearGradient>

      <Modal
        visible={forgotVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setForgotVisible(false)}
      >
        <View
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "rgba(5, 7, 15, 0.55)",
            paddingHorizontal: 24,
          }}
        >
          <View
            style={[
              {
                width: "100%",
                borderRadius: 20,
                padding: 20,
              },
              CARD_SURFACE,
              SHADOWS.modal,
            ]}
          >
            <Text style={{ fontSize: 17, fontWeight: "800", color: COLORS.navy }}>
              Reset password
            </Text>
            <Text
              style={{
                marginTop: 6,
                fontSize: 13,
                lineHeight: 20,
                color: COLORS.muted,
              }}
            >
              {resetSent
                ? "Password reset email delivery is not configured yet. Please contact your LIVfit Care administrator for assistance."
                : "Enter the email associated with your account."}
            </Text>

            {!resetSent ? (
              <TextInput
                value={resetEmail}
                onChangeText={setResetEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                placeholder="you@example.com"
                placeholderTextColor="#94A3B8"
                style={[
                  {
                    marginTop: 14,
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
            ) : null}

            <View
              style={{
                marginTop: 18,
                flexDirection: "row",
                justifyContent: "flex-end",
                gap: 12,
              }}
            >
              <Pressable
                onPress={() => setForgotVisible(false)}
                style={{ paddingHorizontal: 14, paddingVertical: 10 }}
              >
                <Text style={{ fontSize: 13, fontWeight: "600", color: COLORS.muted }}>
                  Close
                </Text>
              </Pressable>
              {!resetSent ? (
                <LoadingTouchable
                  loading={resetting}
                  loadingText="Sending..."
                  spinnerColor="#FFFFFF"
                  textStyle={{ fontSize: 13, fontWeight: "700", color: "#FFFFFF" }}
                  onPress={handleSendReset}
                  style={{
                    borderRadius: 12,
                    backgroundColor: COLORS.navy,
                    paddingHorizontal: 18,
                    paddingVertical: 10,
                  }}
                >
                  <Text style={{ fontSize: 13, fontWeight: "700", color: "#FFFFFF" }}>
                    Send link
                  </Text>
                </LoadingTouchable>
              ) : null}
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
