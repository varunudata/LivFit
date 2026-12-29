import React from "react";
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import { CANVAS_GRADIENT } from "../utils/theme";

/**
 * Signature LivFit full-screen background: crisp white at the top smoothly
 * transitioning into soft sky-blue (#DCE8FF) at the bottom, matching all 23 screens.
 */
export function ScreenBackground({
  children,
  edges = ["top", "bottom"],
  statusBarStyle = "dark",
  style,
}) {
  return (
    <LinearGradient
      colors={CANVAS_GRADIENT}
      locations={[0, 0.45, 1]}
      style={{ flex: 1 }}
    >
      <StatusBar style={statusBarStyle} />
      <SafeAreaView edges={edges} style={[{ flex: 1 }, style]}>
        {children}
      </SafeAreaView>
    </LinearGradient>
  );
}
