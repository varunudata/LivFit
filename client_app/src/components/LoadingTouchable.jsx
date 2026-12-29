import React, { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Text, TouchableOpacity, View } from "react-native";

/**
 * TouchableOpacity wrapper that supports controlled `loading` AND automatic
 * Promise detection on `onPress`. Never uses Pressable function styles
 * (NativeWind v4 cssInterop strips callback styles on iOS/Android).
 */
export function LoadingTouchable({
  loading = false,
  loadingText,
  spinnerColor = "#FFFFFF",
  spinnerSize = "small",
  replaceContent = false,
  onPress,
  disabled = false,
  activeOpacity = 0.85,
  style,
  children,
  accessibilityLabel,
  accessibilityRole = "button",
  textStyle,
  ...rest
}) {
  const [internalLoading, setInternalLoading] = useState(false);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const isLoading = Boolean(loading || internalLoading);
  const isDisabled = Boolean(disabled || isLoading);

  function handlePress(event) {
    if (isDisabled || typeof onPress !== "function") return;
    const result = onPress(event);
    if (result && typeof result.then === "function") {
      setInternalLoading(true);
      Promise.resolve(result).finally(() => {
        if (isMountedRef.current) {
          setInternalLoading(false);
        }
      });
    }
  }

  return (
    <TouchableOpacity
      activeOpacity={activeOpacity}
      onPress={onPress ? handlePress : undefined}
      disabled={isDisabled}
      accessibilityRole={accessibilityRole}
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: isDisabled, busy: isLoading }}
      style={[
        style,
        isLoading
          ? { opacity: 0.88 }
          : disabled
            ? { opacity: 0.5 }
            : null,
      ]}
      {...rest}
    >
      {isLoading ? (
        replaceContent ? (
          <ActivityIndicator size={spinnerSize} color={spinnerColor} />
        ) : (
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
            }}
          >
            <ActivityIndicator size={spinnerSize} color={spinnerColor} />
            {loadingText ? (
              <Text style={textStyle}>{loadingText}</Text>
            ) : (
              children
            )}
          </View>
        )
      ) : (
        children
      )}
    </TouchableOpacity>
  );
}
