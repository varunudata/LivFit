import React, { useEffect, useState } from "react";
import { Modal, Pressable, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { COLORS, SERIF_FONT, SHADOWS } from "../utils/theme";
import { LoadingTouchable } from "./LoadingTouchable";

const FILTER_SECTIONS = [
  {
    key: "duration",
    title: "DURATION",
    iconName: "clock-outline",
    iconColor: "#C0392B",
    options: [
      { value: "<10", label: "< 10 MINS", bg: COLORS.filterYellow, text: "#1E293B" },
      { value: "<20", label: "< 20 MINS", bg: COLORS.filterGreen, text: "#11421E" },
      { value: ">20", label: "> 20 MINS", bg: COLORS.filterRed, text: "#FFFFFF" },
    ],
  },
  {
    key: "intensity",
    title: "INTENSITY",
    iconName: "chart-bar",
    iconColor: "#2563EB",
    options: [
      { value: "EASY", label: "EASY", bg: COLORS.filterYellow, text: "#1E293B" },
      { value: "MEDIUM", label: "MEDIUM", bg: COLORS.filterGreen, text: "#11421E" },
      { value: "HARD", label: "HARD", bg: COLORS.filterRed, text: "#FFFFFF" },
    ],
  },
  {
    key: "postOpStage",
    title: "POST-OPERATIVE RECOVERY",
    iconName: "medical-bag",
    iconColor: "#DC2626",
    options: [
      { value: "<1_WEEK", label: "< 1 WEEK", bg: COLORS.filterYellow, text: "#1E293B" },
      { value: "<4_WEEKS", label: "< 4 WEEKS", bg: COLORS.filterGreen, text: "#11421E" },
      { value: ">4_WEEKS", label: "> 4 WEEKS", bg: COLORS.filterRed, text: "#FFFFFF" },
    ],
  },
];

/**
 * Filter overlay modal matching 15-1-WB03 (Filters.png).
 */
export function WorkoutFilterModal({ visible, filters, onApply, onClose }) {
  const [draft, setDraft] = useState(filters);

  useEffect(() => {
    if (visible) {
      setDraft(filters);
    }
  }, [visible, filters]);

  function toggleValue(key, value) {
    setDraft((prev) => ({
      ...prev,
      [key]: prev[key] === value ? null : value,
    }));
  }

  function handleReset() {
    setDraft({ duration: null, intensity: null, postOpStage: null });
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
          backgroundColor: "rgba(5, 7, 15, 0.48)",
          paddingHorizontal: 20,
        }}
      >
        <View style={[{ width: "100%", borderRadius: 24, overflow: "hidden", backgroundColor: "#F8FBFF" }, SHADOWS.modal]}>
          <LinearGradient
            colors={["#F8FBFF", "#DCE7FF", "#B5C9F9"]}
            style={{ width: "100%", padding: 20, borderRadius: 24 }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 18,
              }}
            >
              <View style={{ width: 28 }} />
              <Text
                style={{
                  fontSize: 15,
                  fontWeight: "700",
                  letterSpacing: 1.5,
                  color: COLORS.slate,
                  fontFamily: SERIF_FONT,
                }}
              >
                FILTER CATEGORIES
              </Text>
              <Pressable
                onPress={onClose}
                accessibilityLabel="Close filters"
                style={{ width: 28, height: 28, alignItems: "center", justifyContent: "center" }}
              >
                <Ionicons name="close" size={22} color="#334155" />
              </Pressable>
            </View>

            {FILTER_SECTIONS.map((section) => (
              <View key={section.key} style={{ marginBottom: 20 }}>
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    marginBottom: 10,
                  }}
                >
                  <MaterialCommunityIcons
                    name={section.iconName}
                    size={22}
                    color={section.iconColor}
                    style={{ marginRight: 8 }}
                  />
                  <Text
                    style={{
                      fontSize: 13,
                      fontWeight: "700",
                      letterSpacing: 0.8,
                      color: COLORS.slate,
                      fontFamily: SERIF_FONT,
                    }}
                  >
                    {section.title}
                  </Text>
                </View>

                <View style={{ flexDirection: "row", gap: 8 }}>
                  {section.options.map((opt) => {
                    const selected = draft[section.key] === opt.value;
                    return (
                      <Pressable
                        key={opt.value}
                        onPress={() => toggleValue(section.key, opt.value)}
                        style={[
                          {
                            flex: 1,
                            height: 38,
                            borderRadius: 8,
                            alignItems: "center",
                            justifyContent: "center",
                            backgroundColor: opt.bg,
                            borderWidth: selected ? 2.5 : 0,
                            borderColor: COLORS.navy,
                            opacity: draft[section.key] && !selected ? 0.5 : 1,
                          },
                          SHADOWS.card,
                        ]}
                      >
                        <Text
                          style={{
                            fontSize: 11,
                            fontWeight: "800",
                            letterSpacing: 0.3,
                            color: opt.text,
                          }}
                        >
                          {opt.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            ))}

            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                marginTop: 4,
              }}
            >
              <LoadingTouchable
                spinnerColor={COLORS.navy}
                onPress={handleReset}
                style={{ paddingVertical: 6 }}
              >
                <Text style={{ fontSize: 13, fontWeight: "700", color: COLORS.navy }}>
                  Clear all
                </Text>
              </LoadingTouchable>

              <LoadingTouchable
                spinnerColor="#15803D"
                onPress={() => onApply(draft)}
                accessibilityLabel="Apply filters"
                style={[
                  {
                    flexDirection: "row",
                    alignItems: "center",
                    borderRadius: 12,
                    backgroundColor: "#FFFFFF",
                    paddingHorizontal: 16,
                    paddingVertical: 9,
                  },
                  SHADOWS.card,
                ]}
              >
                <MaterialCommunityIcons
                  name="filter-check"
                  size={20}
                  color="#16A34A"
                />
                <Text
                  style={{
                    marginLeft: 6,
                    fontSize: 13,
                    fontWeight: "800",
                    color: "#15803D",
                  }}
                >
                  Apply
                </Text>
              </LoadingTouchable>
            </View>
          </LinearGradient>
        </View>
      </View>
    </Modal>
  );
}
