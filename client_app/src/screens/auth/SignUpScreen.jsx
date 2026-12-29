import React, { useState } from "react";
import {
  KeyboardAvoidingView,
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
import { Ionicons } from "@expo/vector-icons";
import { GradientButton } from "../../components/GradientButton";
import { useAppContext } from "../../context/AppContext";
import {
  CANVAS_GRADIENT,
  CARD_SURFACE,
  COLORS,
  INPUT_STYLE,
  SERIF_FONT,
  SHADOWS,
} from "../../utils/theme";
import { signUpSchema } from "../../validators/auth.validator";

/**
 * 03-AUTH03 — Sign up (new) screen.
 */
export function SignUpScreen({ navigation }) {
  const { startSignUp, loginWithGoogle } = useAppContext();
  const [channel, setChannel] = useState("email");
  const [fullName, setFullName] = useState("");
  const [contact, setContact] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [errors, setErrors] = useState({});

  function handleSignUp() {
    const parsed = signUpSchema.safeParse({
      channel,
      fullName,
      contact,
      password,
      confirmPassword,
      acceptedTerms,
    });

    if (!parsed.success) {
      const fieldErrors = parsed.error.flatten().fieldErrors;
      setErrors({
        fullName: fieldErrors.fullName?.[0],
        contact: fieldErrors.contact?.[0],
        password: fieldErrors.password?.[0],
        confirmPassword: fieldErrors.confirmPassword?.[0],
        acceptedTerms: fieldErrors.acceptedTerms?.[0],
      });
      return;
    }

    setErrors({});
    startSignUp(parsed.data);
    navigation.navigate("VerifyCode");
  }

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.canvasTop }}>
      <StatusBar style="light" />
      <View
        style={{
          backgroundColor: COLORS.navy,
          paddingBottom: 24,
          paddingTop: 10,
        }}
      >
        <SafeAreaView
          edges={["top"]}
          style={{ alignItems: "center", paddingTop: 14 }}
        >
          <Text
            style={{
              fontSize: 23,
              fontWeight: "700",
              color: "#FFFFFF",
              fontFamily: SERIF_FONT,
            }}
          >
            LIVfit
          </Text>
          <Text
            style={{
              marginTop: 2,
              fontSize: 21,
              fontWeight: "700",
              letterSpacing: 1.5,
              color: "#FFFFFF",
              fontFamily: SERIF_FONT,
            }}
          >
            TRANSPLANT PRO
          </Text>
        </SafeAreaView>
      </View>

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
              paddingHorizontal: 22,
              paddingTop: 22,
              paddingBottom: 36,
            }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <Text
              style={{
                textAlign: "center",
                fontSize: 25,
                fontWeight: "800",
                color: COLORS.ink,
              }}
            >
              Create your account
            </Text>

            <TouchableOpacity
              activeOpacity={0.86}
              onPress={loginWithGoogle}
              style={{
                marginTop: 18,
                height: 50,
                alignItems: "center",
                justifyContent: "center",
                borderRadius: 12,
                borderWidth: 1,
                borderColor: COLORS.inputBorder,
                backgroundColor: "#FFFFFF",
              }}
            >
              <Text style={{ fontSize: 15, fontWeight: "700", color: COLORS.ink }}>
                Continue with Google
              </Text>
            </TouchableOpacity>

            <View style={{ marginTop: 14, flexDirection: "row", gap: 12 }}>
              {[
                { key: "email", label: "Email" },
                { key: "phone", label: "Phone number" },
              ].map((tab) => {
                const active = channel === tab.key;
                return (
                  <Pressable
                    key={tab.key}
                    onPress={() => {
                      setChannel(tab.key);
                      setErrors((p) => ({ ...p, contact: undefined }));
                    }}
                    style={[
                      {
                        flex: 1,
                        height: 46,
                        borderRadius: 12,
                        alignItems: "center",
                        justifyContent: "center",
                        backgroundColor: active ? COLORS.navy : COLORS.surface,
                      },
                      !active && CARD_SURFACE,
                      SHADOWS.card,
                    ]}
                  >
                    <Text
                      style={{
                        fontSize: 14,
                        fontWeight: "700",
                        color: active ? "#FFFFFF" : COLORS.navy,
                      }}
                    >
                      {tab.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={{ marginTop: 16, gap: 13 }}>
              <View>
                <Text
                  style={{
                    marginBottom: 5,
                    fontSize: 13,
                    fontWeight: "500",
                    color: COLORS.ink,
                  }}
                >
                  Full name
                </Text>
                <TextInput
                  value={fullName}
                  onChangeText={(t) => {
                    setFullName(t);
                    if (errors.fullName)
                      setErrors((p) => ({ ...p, fullName: undefined }));
                  }}
                  placeholder="Arun Kumar"
                  placeholderTextColor="#94A3B8"
                  style={[
                    {
                      height: 48,
                      borderRadius: 12,
                      borderWidth: 1,
                      borderColor: COLORS.inputBorder,
                      backgroundColor: "#FFFFFF",
                      paddingHorizontal: 14,
                      fontSize: 15,
                      color: COLORS.ink,
                    },
                    INPUT_STYLE,
                  ]}
                />
                {errors.fullName ? (
                  <Text style={{ marginTop: 4, fontSize: 12, color: "#DC2626" }}>
                    {errors.fullName}
                  </Text>
                ) : null}
              </View>

              <View>
                <Text
                  style={{
                    marginBottom: 5,
                    fontSize: 13,
                    fontWeight: "500",
                    color: COLORS.ink,
                  }}
                >
                  {channel === "email"
                    ? "Email address (or phone number)"
                    : "Phone number"}
                </Text>
                <TextInput
                  value={contact}
                  onChangeText={(t) => {
                    setContact(t);
                    if (errors.contact)
                      setErrors((p) => ({ ...p, contact: undefined }));
                  }}
                  keyboardType={channel === "email" ? "email-address" : "phone-pad"}
                  autoCapitalize="none"
                  placeholder={
                    channel === "email" ? "you@example.com" : "+91 98765 43210"
                  }
                  placeholderTextColor="#94A3B8"
                  style={[
                    {
                      height: 48,
                      borderRadius: 12,
                      borderWidth: 1,
                      borderColor: COLORS.inputBorder,
                      backgroundColor: "#FFFFFF",
                      paddingHorizontal: 14,
                      fontSize: 15,
                      color: COLORS.ink,
                    },
                    INPUT_STYLE,
                  ]}
                />
                {errors.contact ? (
                  <Text style={{ marginTop: 4, fontSize: 12, color: "#DC2626" }}>
                    {errors.contact}
                  </Text>
                ) : null}
              </View>

              <View>
                <Text
                  style={{
                    marginBottom: 5,
                    fontSize: 13,
                    fontWeight: "500",
                    color: COLORS.ink,
                  }}
                >
                  Password
                </Text>
                <TextInput
                  value={password}
                  onChangeText={(t) => {
                    setPassword(t);
                    if (errors.password)
                      setErrors((p) => ({ ...p, password: undefined }));
                  }}
                  secureTextEntry
                  placeholder="At least 8 characters"
                  placeholderTextColor="#94A3B8"
                  style={[
                    {
                      height: 48,
                      borderRadius: 12,
                      borderWidth: 1,
                      borderColor: COLORS.inputBorder,
                      backgroundColor: "#FFFFFF",
                      paddingHorizontal: 14,
                      fontSize: 15,
                      color: COLORS.ink,
                    },
                    INPUT_STYLE,
                  ]}
                />
                {errors.password ? (
                  <Text style={{ marginTop: 4, fontSize: 12, color: "#DC2626" }}>
                    {errors.password}
                  </Text>
                ) : null}
              </View>

              <View>
                <Text
                  style={{
                    marginBottom: 5,
                    fontSize: 13,
                    fontWeight: "500",
                    color: COLORS.ink,
                  }}
                >
                  Confirm password
                </Text>
                <TextInput
                  value={confirmPassword}
                  onChangeText={(t) => {
                    setConfirmPassword(t);
                    if (errors.confirmPassword)
                      setErrors((p) => ({ ...p, confirmPassword: undefined }));
                  }}
                  secureTextEntry
                  placeholder="Re-enter password"
                  placeholderTextColor="#94A3B8"
                  style={[
                    {
                      height: 48,
                      borderRadius: 12,
                      borderWidth: 1,
                      borderColor: COLORS.inputBorder,
                      backgroundColor: "#FFFFFF",
                      paddingHorizontal: 14,
                      fontSize: 15,
                      color: COLORS.ink,
                    },
                    INPUT_STYLE,
                  ]}
                />
                {errors.confirmPassword ? (
                  <Text style={{ marginTop: 4, fontSize: 12, color: "#DC2626" }}>
                    {errors.confirmPassword}
                  </Text>
                ) : null}
              </View>
            </View>

            <Text style={{ marginTop: 14, fontSize: 12.5, color: COLORS.ink }}>
              We'll send a one-time code to your email or phone.
            </Text>

            <Pressable
              onPress={() => {
                setAcceptedTerms((prev) => !prev);
                if (errors.acceptedTerms)
                  setErrors((p) => ({ ...p, acceptedTerms: undefined }));
              }}
              style={{ marginTop: 12, flexDirection: "row", alignItems: "center" }}
            >
              <View
                style={{
                  marginRight: 10,
                  width: 18,
                  height: 18,
                  borderRadius: 4,
                  borderWidth: 1.5,
                  borderColor: acceptedTerms ? COLORS.navy : "#64748B",
                  backgroundColor: acceptedTerms ? COLORS.navy : "#FFFFFF",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {acceptedTerms ? (
                  <Ionicons name="checkmark" size={12} color="#FFFFFF" />
                ) : null}
              </View>
              <Text style={{ fontSize: 13.5, color: COLORS.ink }}>
                I accept the Terms and Privacy Policy
              </Text>
            </Pressable>
            {errors.acceptedTerms ? (
              <Text style={{ marginTop: 4, fontSize: 12, color: "#DC2626" }}>
                {errors.acceptedTerms}
              </Text>
            ) : null}

            <GradientButton
              title="Sign up"
              variant="black"
              onPress={handleSignUp}
              style={{ marginTop: 18 }}
            />

            <View
              style={{
                marginTop: 18,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={{ fontSize: 15, color: COLORS.ink }}>
                Have an account?{" "}
              </Text>
              <Pressable onPress={() => navigation.navigate("Login")}>
                <Text
                  style={{
                    fontSize: 15,
                    fontWeight: "600",
                    color: COLORS.link,
                    textDecorationLine: "underline",
                  }}
                >
                  Log in
                </Text>
              </Pressable>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </LinearGradient>
    </View>
  );
}
