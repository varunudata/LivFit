import React from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { COLORS, SHADOWS } from "../utils/theme";

/**
 * Pixel-matched button styles across all 23 LivFit mobile reference screens:
 * - "navyGradient": Royal blue -> deep navy horizontal gradient (LOGIN, DONOR, OPEN MELD)
 * - "black": Deep obsidian #05070F (SIGN UP, Log In, RECIPIENT, Save, Edit this day, etc.)
 * - "navySolid": Solid #0B3575 (Workout buddy, Diet tracker)
 * - "skyCard": Soft white -> sky blue #82A6F3 gradient with aligned icon column (07-ONB02 SETUP, DIVE IN)
 * - "workoutCard": Crisp white -> vivid cobalt #2868F6 gradient with aligned icon column (14-WB01 Start Workout, Checklist, Dos and Don'ts)
 * - "yellow": Warm yellow pill #F9D367 (DONE)
 * - "disabled": Cool muted gray #E5E9F2 (Transplant care, Wellness - Coming soon)
 *
 * Uses TouchableOpacity with plain style arrays/objects (never function styles)
 * so NativeWind v4 cssInterop preserves every style property on iOS and Android.
 */
export function GradientButton({
  title,
  subtitle,
  onPress,
  variant = "black",
  icon,
  disabled = false,
  className = "",
  style,
}) {
  const isDisabled = disabled || variant === "disabled";

  if (variant === "navyGradient") {
    return (
      <TouchableOpacity
        activeOpacity={0.86}
        onPress={onPress}
        disabled={isDisabled}
        className={className}
        style={[
          {
            borderRadius: 12,
            overflow: "hidden",
            backgroundColor: COLORS.blueBtnEnd,
            opacity: isDisabled ? 0.5 : 1,
          },
          SHADOWS.button,
          style,
        ]}
      >
        <LinearGradient
          colors={[COLORS.blueBtnStart, COLORS.blueBtnMid, COLORS.blueBtnEnd]}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={{
            height: 54,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            paddingHorizontal: 24,
            borderRadius: 12,
          }}
        >
          {icon ? <View style={{ marginRight: 10 }}>{icon}</View> : null}
          <Text
            style={{
              color: "#FFFFFF",
              fontSize: 16,
              fontWeight: "700",
              letterSpacing: 1.4,
            }}
          >
            {title}
          </Text>
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  if (variant === "skyCard" || variant === "workoutCard") {
    const gradientColors =
      variant === "workoutCard"
        ? ["#F6F7FA", "#B4C7F9", "#2868F6"]
        : ["#F9FAFD", "#C5D2F1", "#82A6F3"];

    return (
      <TouchableOpacity
        activeOpacity={0.86}
        onPress={onPress}
        disabled={isDisabled}
        className={className}
        style={[
          {
            borderRadius: 14,
            overflow: "hidden",
            backgroundColor: "#FFFFFF",
            opacity: isDisabled ? 0.5 : 1,
          },
          SHADOWS.card,
          style,
        ]}
      >
        <LinearGradient
          colors={gradientColors}
          locations={[0, 0.52, 1]}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={{
            height: 66,
            alignItems: "center",
            justifyContent: "center",
            paddingHorizontal: 20,
            borderRadius: 14,
            borderWidth: 1,
            borderColor: "rgba(255,255,255,0.85)",
          }}
        >
          {/* Fixed-width inner row aligns icons and labels in a clean vertical axis */}
          <View
            style={{
              width: variant === "workoutCard" ? 236 : 186,
              flexDirection: "row",
              alignItems: "center",
            }}
          >
            {icon ? (
              <View
                style={{
                  width: 44,
                  alignItems: "center",
                  justifyContent: "center",
                  marginRight: variant === "workoutCard" ? 14 : 16,
                }}
              >
                {icon}
              </View>
            ) : null}
            <Text
              style={{
                flex: 1,
                color: variant === "workoutCard" ? "#1E293B" : "#222E42",
                fontSize: variant === "workoutCard" ? 18 : 17,
                fontWeight: "700",
                letterSpacing: variant === "workoutCard" ? 0.3 : 1.2,
                textAlign: icon ? "left" : "center",
              }}
            >
              {title}
            </Text>
          </View>
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  if (variant === "navySolid") {
    return (
      <TouchableOpacity
        activeOpacity={0.88}
        onPress={onPress}
        disabled={isDisabled}
        className={className}
        style={[
          {
            minHeight: 74,
            borderRadius: 16,
            backgroundColor: COLORS.navy,
            alignItems: "center",
            justifyContent: "center",
            paddingHorizontal: 24,
            paddingVertical: 16,
            opacity: isDisabled ? 0.5 : 1,
          },
          SHADOWS.button,
          style,
        ]}
      >
        <Text
          style={{
            color: "#FFFFFF",
            fontSize: 18,
            fontWeight: "700",
            letterSpacing: 0.3,
          }}
        >
          {title}
        </Text>
        {subtitle ? (
          <Text style={{ color: "#DBEAFE", fontSize: 13, marginTop: 4 }}>
            {subtitle}
          </Text>
        ) : null}
      </TouchableOpacity>
    );
  }

  if (variant === "yellow") {
    return (
      <TouchableOpacity
        activeOpacity={0.86}
        onPress={onPress}
        disabled={isDisabled}
        className={className}
        style={[
          {
            height: 52,
            borderRadius: 26,
            backgroundColor: COLORS.yellowModal,
            alignItems: "center",
            justifyContent: "center",
            paddingHorizontal: 24,
            opacity: isDisabled ? 0.5 : 1,
          },
          SHADOWS.card,
          style,
        ]}
      >
        <Text
          style={{
            color: "#1E293B",
            fontSize: 16,
            fontWeight: "700",
            letterSpacing: 1,
          }}
        >
          {title}
        </Text>
      </TouchableOpacity>
    );
  }

  if (variant === "disabled") {
    return (
      <View
        className={className}
        style={[
          {
            minHeight: 74,
            borderRadius: 16,
            backgroundColor: COLORS.disabledCard,
            alignItems: "center",
            justifyContent: "center",
            paddingHorizontal: 24,
            paddingVertical: 16,
          },
          style,
        ]}
      >
        <Text
          style={{
            color: COLORS.disabledText,
            fontSize: 18,
            fontWeight: "700",
          }}
        >
          {title}
        </Text>
        {subtitle ? (
          <Text style={{ color: "#5E6B80", fontSize: 13, marginTop: 4 }}>
            {subtitle}
          </Text>
        ) : null}
      </View>
    );
  }

  return (
    <TouchableOpacity
      activeOpacity={0.86}
      onPress={onPress}
      disabled={isDisabled}
      className={className}
      style={[
        {
          height: 54,
          borderRadius: 12,
          backgroundColor: COLORS.obsidian,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          paddingHorizontal: 24,
          opacity: isDisabled ? 0.5 : 1,
        },
        SHADOWS.button,
        style,
      ]}
    >
      {icon ? <View style={{ marginRight: 8 }}>{icon}</View> : null}
      <Text
        style={{
          color: "#FFFFFF",
          fontSize: 16,
          fontWeight: "700",
          letterSpacing: 0.6,
        }}
      >
        {title}
      </Text>
    </TouchableOpacity>
  );
}
