import React, { useEffect, useRef, useState } from "react";
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { BottomNavBar } from "../../components/BottomNavBar";
import { BrandLogo } from "../../components/BrandLogo";
import { GradientButton } from "../../components/GradientButton";
import { LoadingTouchable } from "../../components/LoadingTouchable";
import { MeldCalculatorModal } from "../../components/MeldCalculatorModal";
import { ScreenBackground } from "../../components/ScreenBackground";
import { useAppContext } from "../../context/AppContext";
import { APP_IMAGES } from "../../utils/assets";
import {
  canAccessMeldCalculator,
  getRoleLabel,
} from "../../utils/roleAccess";
import { CARD_SURFACE, COLORS, INPUT_STYLE, SHADOWS } from "../../utils/theme";
import { editProfileSchema } from "../../validators/profile.validator";

/**
 * 20-PR01 — Edit Profile screen + MELD Calculator modal (Recipient-only).
 */
export function EditProfileScreen({ navigation }) {
  const { user, updateProfile, saveMeldInputs, logout } =
    useAppContext();

  const [fullName, setFullName] = useState(user?.fullName || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [surgeryWeek, setSurgeryWeek] = useState(
    user?.surgeryWeek !== undefined ? String(user.surgeryWeek) : "",
  );
  const [errors, setErrors] = useState({});
  const [savedBanner, setSavedBanner] = useState(null);
  const [meldVisible, setMeldVisible] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const isRecipient = canAccessMeldCalculator(user?.role);

  async function handleSaveProfile() {
    if (saving) return;
    const parsed = editProfileSchema.safeParse({
      fullName,
      phone,
      surgeryWeek,
    });

    if (!parsed.success) {
      const fieldErrors = parsed.error.flatten().fieldErrors;
      setErrors({
        fullName: fieldErrors.fullName?.[0],
        phone: fieldErrors.phone?.[0],
        surgeryWeek: fieldErrors.surgeryWeek?.[0],
      });
      setSavedBanner(null);
      return;
    }

    setErrors({});
    setSaving(true);
    try {
      await updateProfile(parsed.data);
      if (isMountedRef.current) {
        setSavedBanner({
          type: "success",
          text: "Profile saved to LivFit server.",
        });
      }
    } catch {
      if (isMountedRef.current) {
        setSavedBanner({
          type: "error",
          text: "Failed to save profile. Please try again.",
        });
      }
    } finally {
      if (isMountedRef.current) {
        setSaving(false);
      }
    }
  }

  async function performLogout() {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await logout();
    } catch {
      // Clear local session regardless
    } finally {
      if (isMountedRef.current) {
        setLoggingOut(false);
      }
    }
  }

  function handleLogout() {
    if (loggingOut) return;
    Alert.alert("Log out", "Are you sure you want to log out of LivFit?", [
      { text: "Cancel", style: "cancel" },
      { text: "Log out", style: "destructive", onPress: performLogout },
    ]);
  }

  return (
    <ScreenBackground edges={["top"]}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          paddingHorizontal: 16,
          paddingTop: 8,
        }}
      >
        <Pressable
          onPress={() => navigation.goBack()}
          accessibilityLabel="Back"
          style={{
            width: 38,
            height: 38,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Ionicons name="chevron-back" size={24} color={COLORS.navy} />
        </Pressable>
        <LoadingTouchable
          loading={loggingOut}
          loadingText="Logging out..."
          spinnerColor="#DC2626"
          textStyle={{ fontSize: 13, fontWeight: "700", color: "#DC2626" }}
          onPress={handleLogout}
          style={{ paddingHorizontal: 8, paddingVertical: 6 }}
        >
          <Text style={{ fontSize: 13, fontWeight: "700", color: "#DC2626" }}>
            Log out
          </Text>
        </LoadingTouchable>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 22, paddingBottom: 28 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={{ alignItems: "center" }}>
          <BrandLogo variant="dark" size="sm" />

          <Text
            style={{
              marginTop: 16,
              fontSize: 17,
              fontWeight: "800",
              letterSpacing: 2.2,
              color: COLORS.slate,
            }}
          >
            EDIT PROFILE
          </Text>

          <View
            style={[
              {
                marginTop: 14,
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

          <View
            style={{
              marginTop: 10,
              borderRadius: 999,
              backgroundColor: "rgba(11, 53, 117, 0.08)",
              paddingHorizontal: 14,
              paddingVertical: 5,
            }}
          >
            <Text
              style={{
                fontSize: 11,
                fontWeight: "800",
                letterSpacing: 1.2,
                color: COLORS.navy,
                textTransform: "uppercase",
              }}
            >
              {getRoleLabel(user?.role)}
            </Text>
          </View>
        </View>

        <View
          style={[
            {
              marginTop: 20,
              gap: 14,
              borderRadius: 18,
              padding: 16,
            },
            CARD_SURFACE,
            SHADOWS.card,
          ]}
        >
          <View>
            <Text
              style={{
                marginBottom: 6,
                fontSize: 13,
                fontWeight: "600",
                color: COLORS.slate,
              }}
            >
              Full name
            </Text>
            <TextInput
              value={fullName}
              onChangeText={(t) => {
                setFullName(t);
                setSavedBanner(null);
                if (errors.fullName)
                  setErrors((p) => ({ ...p, fullName: undefined }));
              }}
              placeholder="Your name"
              placeholderTextColor="#94A3B8"
              style={[
                {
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
            {errors.fullName ? (
              <Text style={{ marginTop: 4, fontSize: 12, color: "#DC2626" }}>
                {errors.fullName}
              </Text>
            ) : null}
          </View>

          <View>
            <Text
              style={{
                marginBottom: 6,
                fontSize: 13,
                fontWeight: "600",
                color: COLORS.slate,
              }}
            >
              Email
            </Text>
            <View
              style={{
                height: 46,
                justifyContent: "center",
                borderRadius: 12,
                backgroundColor: "#F1F5F9",
                paddingHorizontal: 14,
              }}
            >
              <Text style={{ fontSize: 14, color: COLORS.muted }}>
                {user?.email || "Not set"}
              </Text>
            </View>
          </View>

          <View>
            <Text
              style={{
                marginBottom: 6,
                fontSize: 13,
                fontWeight: "600",
                color: COLORS.slate,
              }}
            >
              Phone
            </Text>
            <TextInput
              value={phone}
              onChangeText={(t) => {
                setPhone(t);
                setSavedBanner(null);
              }}
              keyboardType="phone-pad"
              placeholder="+91 98765 43210"
              placeholderTextColor="#94A3B8"
              style={[
                {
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
          </View>

          <View>
            <Text
              style={{
                marginBottom: 6,
                fontSize: 13,
                fontWeight: "600",
                color: COLORS.slate,
              }}
            >
              Weeks since surgery
            </Text>
            <TextInput
              value={surgeryWeek}
              onChangeText={(t) => {
                setSurgeryWeek(t);
                setSavedBanner(null);
                if (errors.surgeryWeek)
                  setErrors((p) => ({ ...p, surgeryWeek: undefined }));
              }}
              keyboardType="number-pad"
              placeholder="e.g. 6"
              placeholderTextColor="#94A3B8"
              style={[
                {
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
            {errors.surgeryWeek ? (
              <Text style={{ marginTop: 4, fontSize: 12, color: "#DC2626" }}>
                {errors.surgeryWeek}
              </Text>
            ) : null}
          </View>

          <View>
            <Text
              style={{
                marginBottom: 6,
                fontSize: 13,
                fontWeight: "600",
                color: COLORS.slate,
              }}
            >
              Account role
            </Text>
            <View
              style={{
                height: 46,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                borderRadius: 12,
                backgroundColor: "#F1F5F9",
                paddingHorizontal: 14,
              }}
            >
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: "700",
                  color: COLORS.navy,
                }}
              >
                {getRoleLabel(user?.role)}
              </Text>
              <Ionicons name="lock-closed-outline" size={16} color={COLORS.muted} />
            </View>
            <Text
              style={{
                marginTop: 6,
                fontSize: 12,
                lineHeight: 17,
                color: COLORS.muted,
              }}
            >
              Account role is locked after onboarding. Contact your LIVfit Care
              team if a correction is needed.
            </Text>
          </View>
        </View>

        {/* Role-gated MELD Calculator section (RECIPIENT only) */}
        <View
          style={[
            {
              marginTop: 16,
              borderRadius: 18,
              padding: 16,
            },
            CARD_SURFACE,
            SHADOWS.card,
          ]}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Text style={{ fontSize: 15, fontWeight: "800", color: COLORS.navy }}>
              MELD Calculator
            </Text>
            <Text style={{ fontSize: 12, fontWeight: "600", color: COLORS.muted }}>
              {isRecipient ? "Recipient tool" : "Recipients only"}
            </Text>
          </View>

          {isRecipient ? (
            <>
              <Text
                style={{
                  marginTop: 6,
                  fontSize: 13,
                  lineHeight: 19,
                  color: COLORS.muted,
                }}
              >
                Enter your INR, Bilirubin, Creatinine, and Sodium values.
              </Text>
              {user?.savedMeldInputs ? (
                <Text
                  style={{
                    marginTop: 8,
                    fontSize: 12.5,
                    fontWeight: "700",
                    color: COLORS.navy,
                  }}
                >
                  Saved inputs: INR {user.savedMeldInputs.inr} · Bilirubin{" "}
                  {user.savedMeldInputs.bilirubin} · Creatinine{" "}
                  {user.savedMeldInputs.creatinine} · Sodium{" "}
                  {user.savedMeldInputs.sodium}
                </Text>
              ) : null}
              <GradientButton
                title="OPEN MELD CALCULATOR"
                variant="navyGradient"
                onPress={() => setMeldVisible(true)}
                style={{ marginTop: 14 }}
              />
            </>
          ) : (
            <Text
              style={{
                marginTop: 6,
                fontSize: 13,
                lineHeight: 20,
                color: COLORS.muted,
              }}
            >
              The MELD Calculator is only available for Recipient accounts. As a
              Donor, your profile focuses on recovery progress, nutrition, and
              guided workouts.
            </Text>
          )}
        </View>

        {savedBanner ? (
          <View
            accessibilityRole="alert"
            style={{
              marginTop: 14,
              borderRadius: 12,
              borderWidth: 1,
              borderColor:
                savedBanner.type === "error" ? "#FECACA" : "#A7F3D0",
              backgroundColor:
                savedBanner.type === "error" ? "#FEF2F2" : "#ECFDF5",
              paddingHorizontal: 14,
              paddingVertical: 10,
            }}
          >
            <Text
              style={{
                textAlign: "center",
                fontSize: 13,
                fontWeight: "700",
                color: savedBanner.type === "error" ? "#B91C1C" : "#047857",
              }}
            >
              {savedBanner.text}
            </Text>
          </View>
        ) : null}

        <View style={{ marginTop: 22, alignItems: "center" }}>
          <GradientButton
            title="SAVE"
            loadingTitle="SAVING..."
            loading={saving}
            disabled={loggingOut}
            variant="black"
            onPress={handleSaveProfile}
            style={{ width: 200 }}
          />
        </View>
      </ScrollView>
      </KeyboardAvoidingView>

      <BottomNavBar navigation={navigation} activeRoute="EditProfile" />

      {isRecipient ? (
        <MeldCalculatorModal
          visible={meldVisible}
          initialValues={user?.savedMeldInputs}
          onSave={async (vals) => {
            await saveMeldInputs(vals);
          }}
          onClose={() => setMeldVisible(false)}
        />
      ) : null}
    </ScreenBackground>
  );
}
