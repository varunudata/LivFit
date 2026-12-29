import React from "react";
import { Image, View } from "react-native";
import { APP_IMAGES } from "../utils/assets";

/**
 * Renders the authentic LIVfit TRANSPLANT PRO logo mark (light on dark navy,
 * dark on ice-blue/white backgrounds).
 */
export function BrandLogo({ variant = "light", size = "md" }) {
  const source = variant === "light" ? APP_IMAGES.logoLight : APP_IMAGES.logoDark;
  const dimensions =
    size === "lg"
      ? { width: 225, height: 118 }
      : size === "sm"
        ? { width: 132, height: 70 }
        : { width: 168, height: 88 };

  return (
    <View style={{ alignItems: "center", justifyContent: "center" }}>
      <Image source={source} style={dimensions} resizeMode="contain" />
    </View>
  );
}
