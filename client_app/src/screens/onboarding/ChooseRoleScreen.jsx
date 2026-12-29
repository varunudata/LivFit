import React, { useEffect, useRef, useState } from "react";
import { Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { BrandLogo } from "../../components/BrandLogo";
import { GradientButton } from "../../components/GradientButton";
import { LoadingTouchable } from "../../components/LoadingTouchable";
import { ScreenBackground } from "../../components/ScreenBackground";
import { useAppContext } from "../../context/AppContext";
import { extractApiErrorMessage } from "../../services/api";
import { ROLES } from "../../utils/roleAccess";
import { COLORS } from "../../utils/theme";

/**
 * 06-ONB01 — Choose role (DONOR or RECIPIENT).
 */
export function ChooseRoleScreen({ navigation }) {
  const { selectRole, logout } = useAppContext();
  const [selectingRole, setSelectingRole] = useState(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  async function handleSelectRole(role) {
    if (selectingRole || loggingOut) return;
    setErrorMessage("");
    setSelectingRole(role);
    try {
      await selectRole(role);
    } catch (err) {
      if (isMountedRef.current) {
        setErrorMessage(
          extractApiErrorMessage(err, "Could not save your role. Please try again."),
        );
      }
    } finally {
      if (isMountedRef.current) {
        setSelectingRole(null);
      }
    }
  }

  async function handleBack() {
    if (selectingRole || loggingOut) return;
    if (navigation.canGoBack()) {
      navigation.goBack();
      return;
    }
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

  return (
    <ScreenBackground style={{ paddingHorizontal: 32 }}>
      <View style={{ alignItems: "flex-end", paddingTop: 8 }}>
        <LoadingTouchable
          loading={loggingOut}
          disabled={Boolean(selectingRole)}
          replaceContent
          spinnerColor="#64748B"
          onPress={handleBack}
          accessibilityLabel="Back"
          style={{
            width: 38,
            height: 38,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Ionicons name="chevron-back" size={24} color="#64748B" />
        </LoadingTouchable>
      </View>

      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          paddingBottom: 24,
        }}
      >
        <Text
          style={{
            fontSize: 30,
            fontWeight: "400",
            letterSpacing: 3.5,
            color: COLORS.slate,
          }}
        >
          WELCOME
        </Text>
        <Text
          style={{
            marginTop: 22,
            fontSize: 16,
            fontWeight: "500",
            color: "#334155",
          }}
        >
          Are you a
        </Text>

        <View style={{ marginTop: 18, width: "100%", maxWidth: 292 }}>
          <GradientButton
            title="DONOR"
            loadingTitle="SAVING..."
            variant="navyGradient"
            loading={selectingRole === ROLES.DONOR}
            disabled={Boolean(selectingRole && selectingRole !== ROLES.DONOR) || loggingOut}
            onPress={() => handleSelectRole(ROLES.DONOR)}
          />

          <Text
            style={{
              marginVertical: 16,
              textAlign: "center",
              fontSize: 16,
              fontWeight: "500",
              color: "#334155",
            }}
          >
            or a
          </Text>

          <GradientButton
            title="RECIPIENT"
            loadingTitle="SAVING..."
            variant="black"
            loading={selectingRole === ROLES.RECIPIENT}
            disabled={Boolean(selectingRole && selectingRole !== ROLES.RECIPIENT) || loggingOut}
            onPress={() => handleSelectRole(ROLES.RECIPIENT)}
          />

          {errorMessage ? (
            <Text
              style={{
                marginTop: 14,
                textAlign: "center",
                fontSize: 12.5,
                fontWeight: "600",
                color: "#B91C1C",
              }}
            >
              {errorMessage}
            </Text>
          ) : null}
        </View>
      </View>

      <View style={{ alignItems: "center", paddingBottom: 32 }}>
        <BrandLogo variant="dark" size="sm" />
      </View>
    </ScreenBackground>
  );
}
