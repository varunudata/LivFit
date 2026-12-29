import React, { useEffect, useRef, useState } from "react";
import { Modal, Pressable, Text, TextInput, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { CARD_SURFACE, COLORS, INPUT_STYLE, SHADOWS } from "../utils/theme";
import { meldInputSchema } from "../validators/profile.validator";
import { GradientButton } from "./GradientButton";
import { LoadingTouchable } from "./LoadingTouchable";

const FIELDS = [
  { key: "inr", label: "INR", placeholder: "e.g. 1.2" },
  { key: "bilirubin", label: "BILIRUBIN", placeholder: "e.g. 1.8" },
  { key: "creatinine", label: "CREATININE", placeholder: "e.g. 1.0" },
  { key: "sodium", label: "SODIUM", placeholder: "e.g. 138" },
];

/**
 * MELD Calculator modal matching 20-PR01 (MELD calculator.png).
 * Strictly follows Phase 2 clinical guardrails — NO invented clinical formula.
 */
export function MeldCalculatorModal({
  visible,
  initialValues,
  onSave,
  onClose,
}) {
  const [values, setValues] = useState({
    inr: "",
    bilirubin: "",
    creatinine: "",
    sodium: "",
  });
  const [errors, setErrors] = useState({});
  const [resultLabel, setResultLabel] = useState("");
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);
  const [calculating, setCalculating] = useState(false);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (visible) {
      setValues({
        inr: initialValues?.inr ?? "",
        bilirubin: initialValues?.bilirubin ?? "",
        creatinine: initialValues?.creatinine ?? "",
        sodium: initialValues?.sodium ?? "",
      });
      setErrors({});
      setResultLabel("");
      setNotice("");
      setSaving(false);
      setCalculating(false);
    }
  }, [visible, initialValues]);

  function validateInputs() {
    const parsed = meldInputSchema.safeParse(values);
    if (!parsed.success) {
      const fieldErrors = parsed.error.flatten().fieldErrors;
      const mapped = {};
      for (const [k, list] of Object.entries(fieldErrors)) {
        if (list?.[0]) mapped[k] = list[0];
      }
      setErrors(mapped);
      return false;
    }
    setErrors({});
    return true;
  }

  function handleCalculate() {
    if (!validateInputs()) {
      setResultLabel("");
      setNotice("");
      return;
    }
    setCalculating(true);
    setTimeout(() => {
      if (!isMountedRef.current) return;
      setCalculating(false);
      setResultLabel("Pending");
      setNotice(
        "Validated lab values are ready. Verified clinical MELD calculation is pending approved formula integration.",
      );
    }, 300);
  }

  async function handleSave() {
    if (!validateInputs() || saving) return;
    setSaving(true);
    try {
      await onSave(values);
      if (isMountedRef.current) {
        setNotice("Lab values saved to your profile (score remains Pending).");
      }
    } catch {
      if (isMountedRef.current) {
        setNotice("Could not save lab values. Please try again.");
      }
    } finally {
      if (isMountedRef.current) {
        setSaving(false);
      }
    }
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "rgba(5, 7, 15, 0.5)",
          paddingHorizontal: 22,
        }}
      >
        <View style={{ width: "100%", alignItems: "center" }}>
          <View style={[{ width: "100%", borderRadius: 24, overflow: "hidden", backgroundColor: "#F7FAFB" }, SHADOWS.modal]}>
            <LinearGradient
              colors={["#F7FAFB", "#8DBBF9", "#237EF7"]}
              locations={[0, 0.55, 1]}
              style={{
                width: "100%",
                paddingHorizontal: 20,
                paddingTop: 18,
                paddingBottom: 24,
                borderRadius: 24,
              }}
            >
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "flex-start",
                  justifyContent: "space-between",
                  marginBottom: 20,
                }}
              >
                <View style={{ width: 28 }} />
                <Text
                  style={{
                    textAlign: "center",
                    fontSize: 20,
                    fontWeight: "800",
                    lineHeight: 25,
                    color: COLORS.slate,
                  }}
                >
                  {"MELD\nCalculator"}
                </Text>
                <Pressable
                  onPress={onClose}
                  accessibilityLabel="Close MELD calculator"
                  style={{ width: 28, height: 28, alignItems: "center", justifyContent: "center" }}
                >
                  <Ionicons name="close" size={24} color={COLORS.slate} />
                </Pressable>
              </View>

              {FIELDS.map((field) => (
                <View key={field.key} style={{ marginBottom: 14 }}>
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <Text
                      style={{
                        width: 118,
                        fontSize: 13,
                        fontWeight: "700",
                        letterSpacing: 0.8,
                        color: "#334155",
                      }}
                    >
                      {field.label}
                    </Text>
                    <TextInput
                      value={values[field.key]}
                      onChangeText={(text) => {
                        setValues((prev) => ({ ...prev, [field.key]: text }));
                        if (errors[field.key]) {
                          setErrors((prev) => ({ ...prev, [field.key]: undefined }));
                        }
                      }}
                      keyboardType="decimal-pad"
                      placeholder={field.placeholder}
                      placeholderTextColor="#94A3B8"
                      style={[
                        {
                          flex: 1,
                          height: 44,
                          borderRadius: 12,
                          paddingHorizontal: 14,
                          fontSize: 14,
                          fontWeight: "600",
                          color: COLORS.ink,
                        },
                        CARD_SURFACE,
                        INPUT_STYLE,
                        SHADOWS.card,
                      ]}
                    />
                  </View>
                  {errors[field.key] ? (
                    <Text
                      style={{
                        marginTop: 4,
                        textAlign: "right",
                        fontSize: 11,
                        fontWeight: "600",
                        color: "#7F1D1D",
                      }}
                    >
                      {errors[field.key]}
                    </Text>
                  ) : null}
                </View>
              ))}

              <View
                style={{
                  marginTop: 10,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <LoadingTouchable
                  loading={calculating}
                  disabled={saving}
                  spinnerColor="#064E3B"
                  replaceContent
                  onPress={handleCalculate}
                  style={[
                    {
                      height: 44,
                      width: 126,
                      borderRadius: 22,
                      backgroundColor: COLORS.meldGreen,
                      alignItems: "center",
                      justifyContent: "center",
                    },
                    SHADOWS.card,
                  ]}
                >
                  <Text
                    style={{
                      fontSize: 13,
                      fontWeight: "800",
                      letterSpacing: 0.8,
                      color: "#064E3B",
                    }}
                  >
                    CALCULATE
                  </Text>
                </LoadingTouchable>

                <View
                  style={[
                    {
                      marginLeft: 12,
                      flex: 1,
                      height: 44,
                      borderRadius: 12,
                      backgroundColor: "#FFFFFF",
                      alignItems: "center",
                      justifyContent: "center",
                      paddingHorizontal: 12,
                    },
                    SHADOWS.card,
                  ]}
                >
                  <Text
                    style={{
                      fontSize: 14,
                      fontWeight: "800",
                      color: COLORS.navy,
                    }}
                  >
                    {resultLabel || "—"}
                  </Text>
                </View>
              </View>

              {notice ? (
                <View
                  style={{
                    marginTop: 16,
                    borderRadius: 12,
                    backgroundColor: "rgba(255,255,255,0.94)",
                    paddingHorizontal: 12,
                    paddingVertical: 10,
                  }}
                >
                  <Text
                    style={{
                      textAlign: "center",
                      fontSize: 12,
                      lineHeight: 17,
                      color: COLORS.navy,
                    }}
                  >
                    {notice}
                  </Text>
                </View>
              ) : null}
            </LinearGradient>
          </View>

          <GradientButton
            title="SAVE"
            loadingTitle="SAVING..."
            loading={saving}
            variant="black"
            onPress={handleSave}
            style={{ marginTop: 22, width: 184, borderRadius: 14 }}
          />
        </View>
      </View>
    </Modal>
  );
}
