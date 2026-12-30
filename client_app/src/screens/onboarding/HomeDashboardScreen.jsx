import React, { useEffect, useRef, useState } from "react";
import { Alert, Image, Pressable, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { BottomNavBar } from "../../components/BottomNavBar";
import { GradientButton } from "../../components/GradientButton";
import { LoadingTouchable } from "../../components/LoadingTouchable";
import { ScreenBackground } from "../../components/ScreenBackground";
import { useAppContext } from "../../context/AppContext";
import { useNavLoading } from "../../hooks/useNavLoading";
import { APP_IMAGES } from "../../utils/assets";
import { getRoleLabel } from "../../utils/roleAccess";
import { COLORS, SCRIPT_FONT, SHADOWS } from "../../utils/theme";

/**
 * 07-ONB02 — Home dashboard screen (Donor & Recipient entry point).
 */
export function HomeDashboardScreen({ navigation }) {
  const {
    user,
    helpRequests = [],
    workspaceError,
    workspaceRefreshing,
    refreshWorkspace,
    logout,
  } = useAppContext();
  const { navigatingKey, navigateWithLoading } = useNavLoading(navigation);
  const [loggingOut, setLoggingOut] = useState(false);
  const isMountedRef = useRef(true);
  const displayName = (user?.fullName || "USER").toUpperCase();
  const roleLabel = getRoleLabel(user?.role);
  const openHelpCount = helpRequests.filter((r) => !r.isResolved).length;

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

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

  function handleLogoutPress() {
    if (loggingOut) return;
    Alert.alert(
      "Sign out",
      "Are you sure you want to sign out of LivFit?",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Sign out", style: "destructive", onPress: performLogout },
      ],
    );
  }

  return (
    <ScreenBackground edges={["top"]}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          paddingHorizontal: 20,
          paddingTop: 8,
        }}
      >
        <LoadingTouchable
          loading={navigatingKey === "HelpRequests"}
          disabled={loggingOut}
          spinnerColor={COLORS.navy}
          onPress={() =>
            navigateWithLoading("HelpRequests", () =>
              navigation.navigate("HelpRequests"),
            )
          }
          accessibilityLabel="Help and Support"
          style={[
            {
              height: 36,
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
              borderRadius: 999,
              borderWidth: 1,
              borderColor: COLORS.cardBorder,
              backgroundColor: "rgba(255,255,255,0.88)",
              paddingHorizontal: 12,
            },
            SHADOWS.card,
          ]}
        >
          <Ionicons name="help-circle-outline" size={18} color={COLORS.navy} />
          <Text style={{ fontSize: 13, fontWeight: "700", color: COLORS.navy }}>
            Help
          </Text>
          {openHelpCount > 0 ? (
            <View
              style={{
                minWidth: 18,
                height: 18,
                borderRadius: 9,
                backgroundColor: COLORS.navy,
                alignItems: "center",
                justifyContent: "center",
                paddingHorizontal: 5,
              }}
            >
              <Text
                style={{
                  fontSize: 10,
                  fontWeight: "800",
                  color: "#FFFFFF",
                }}
              >
                {openHelpCount}
              </Text>
            </View>
          ) : null}
        </LoadingTouchable>

        <LoadingTouchable
          loading={loggingOut}
          replaceContent
          spinnerColor="#64748B"
          onPress={handleLogoutPress}
          accessibilityLabel="Sign out"
          style={{
            width: 38,
            height: 38,
            borderRadius: 12,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Ionicons name="log-out-outline" size={22} color="#64748B" />
        </LoadingTouchable>
      </View>

      {workspaceError ? (
        <View
          style={{
            marginHorizontal: 20,
            marginTop: 10,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 10,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: "#FECACA",
            backgroundColor: "#FEF2F2",
            paddingHorizontal: 12,
            paddingVertical: 9,
          }}
        >
          <Text style={{ flex: 1, fontSize: 12, color: "#B91C1C" }}>
            {workspaceError}
          </Text>
          <LoadingTouchable
            loading={workspaceRefreshing}
            spinnerColor="#B91C1C"
            onPress={refreshWorkspace}
            accessibilityLabel="Retry syncing data"
            style={{
              borderRadius: 8,
              backgroundColor: "#FFFFFF",
              paddingHorizontal: 10,
              paddingVertical: 5,
            }}
          >
            <Text style={{ fontSize: 12, fontWeight: "700", color: "#B91C1C" }}>
              Retry
            </Text>
          </LoadingTouchable>
        </View>
      ) : null}

      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          paddingHorizontal: 32,
          paddingBottom: 16,
        }}
      >
        <Text
          style={{
            fontSize: 54,
            color: COLORS.ink,
            fontFamily: SCRIPT_FONT,
            fontStyle: "italic",
          }}
        >
          Hello!
        </Text>

        <Pressable
          onPress={() => navigation.navigate("EditProfile")}
          accessibilityRole="button"
          accessibilityLabel="Open profile settings"
          style={{ marginTop: 12, alignItems: "center" }}
        >
          <View
            style={[
              {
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
          <Text
            numberOfLines={2}
            style={{
              marginTop: 12,
              textAlign: "center",
              fontSize: 14,
              fontWeight: "600",
              letterSpacing: 2,
              color: "#334155",
            }}
          >
            {displayName}
          </Text>
          <View
            style={{
              marginTop: 6,
              borderRadius: 999,
              backgroundColor: "rgba(11, 53, 117, 0.08)",
              paddingHorizontal: 10,
              paddingVertical: 3,
            }}
          >
            <Text
              style={{
                fontSize: 10,
                fontWeight: "700",
                letterSpacing: 1.2,
                color: COLORS.navy,
                textTransform: "uppercase",
              }}
            >
              {roleLabel}
            </Text>
          </View>
        </Pressable>

        <Text
          style={{
            marginTop: 24,
            fontSize: 21,
            fontWeight: "500",
            letterSpacing: 3.5,
            color: COLORS.slate,
          }}
        >
          DASHBOARD
        </Text>

        <View style={{ marginTop: 24, width: "100%", gap: 20 }}>
          <GradientButton
            title="SETUP"
            variant="skyCard"
            loading={navigatingKey === "EditProfile"}
            disabled={Boolean(navigatingKey && navigatingKey !== "EditProfile")}
            icon={<Ionicons name="settings-outline" size={30} color="#475569" />}
            onPress={() =>
              navigateWithLoading("EditProfile", () =>
                navigation.navigate("EditProfile"),
              )
            }
          />

          <GradientButton
            title="DIVE IN"
            variant="skyCard"
            loading={navigatingKey === "DiveIn"}
            disabled={Boolean(navigatingKey && navigatingKey !== "DiveIn")}
            icon={<Ionicons name="play-circle-outline" size={32} color="#475569" />}
            onPress={() =>
              navigateWithLoading("DiveIn", () => navigation.navigate("DiveIn"))
            }
          />
        </View>
      </View>

      <BottomNavBar navigation={navigation} activeRoute="HomeDashboard" />
    </ScreenBackground>
  );
}
