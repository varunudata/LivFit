import React, { useEffect, useRef, useState } from "react";
import { Image, Linking, Modal, Pressable, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { APP_IMAGES } from "../utils/assets";
import { COLORS, SHADOWS } from "../utils/theme";
import { isValidExternalVideoUrl } from "../utils/workoutCalculations";
import { GradientButton } from "./GradientButton";
import { LoadingTouchable } from "./LoadingTouchable";

/**
 * Video player modal matching 16-0-WB04 (Video player) and 16-1-WB05 (Workout completed).
 */
export function WorkoutVideoModal({
  visible,
  video,
  userName,
  onMarkDone,
  onViewProgress,
  onClose,
}) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [showCelebration, setShowCelebration] = useState(false);
  const [saving, setSaving] = useState(false);
  const [openingVideo, setOpeningVideo] = useState(false);
  const [saveError, setSaveError] = useState("");
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!visible) {
      setIsPlaying(false);
      setElapsedSeconds(0);
      setShowCelebration(false);
      setSaving(false);
      setSaveError("");
    }
  }, [visible, video?.id]);

  useEffect(() => {
    if (!isPlaying) return undefined;
    const timer = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [isPlaying]);

  if (!video) return null;

  const hasExternalUrl = isValidExternalVideoUrl(video.videoUrl);
  const firstName = (userName || "FRIEND").split(" ")[0].toUpperCase();
  const mins = String(Math.floor(elapsedSeconds / 60)).padStart(2, "0");
  const secs = String(elapsedSeconds % 60).padStart(2, "0");

  async function handleOpenVideoLink() {
    if (!hasExternalUrl || openingVideo) return;
    setOpeningVideo(true);
    setSaveError("");
    try {
      const supported = await Linking.canOpenURL(video.videoUrl.trim());
      if (!supported) {
        if (isMountedRef.current) {
          setSaveError("Cannot open this video link on your device.");
        }
        return;
      }
      await Linking.openURL(video.videoUrl.trim());
    } catch {
      if (isMountedRef.current) {
        setSaveError("Unable to open the external video link.");
      }
    } finally {
      if (isMountedRef.current) {
        setOpeningVideo(false);
      }
    }
  }

  async function handleDonePress() {
    setIsPlaying(false);
    if (showCelebration || saving) return;
    setSaving(true);
    setSaveError("");
    try {
      await onMarkDone(video);
      if (isMountedRef.current) {
        setShowCelebration(true);
      }
    } catch {
      if (isMountedRef.current) {
        setSaveError("Could not log workout. Please try again.");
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
          backgroundColor: "rgba(5, 7, 15, 0.55)",
          paddingHorizontal: 16,
        }}
      >
        <View style={[{ width: "100%", borderRadius: 26, overflow: "hidden", backgroundColor: "#F8FBFF" }, SHADOWS.modal]}>
          <LinearGradient
            colors={["#F8FBFF", "#D8E5FF", "#B5C9F9"]}
            style={{ width: "100%", padding: 18, borderRadius: 26 }}
          >
            <View style={{ flexDirection: "row", justifyContent: "flex-end", marginBottom: 8 }}>
              <Pressable
                onPress={onClose}
                accessibilityLabel="Close video modal"
                style={{ width: 32, height: 32, alignItems: "center", justifyContent: "center" }}
              >
                <Ionicons name="close" size={24} color="#334155" />
              </Pressable>
            </View>

            <View
              style={{
                position: "relative",
                overflow: "hidden",
                borderRadius: 18,
                backgroundColor: "#0F172A",
              }}
            >
              <Image
                source={APP_IMAGES[video.videoHeroKey] || APP_IMAGES.videoHero}
                style={{ width: "100%", height: 236 }}
                resizeMode="cover"
              />
              {isPlaying ? (
                <View
                  style={{
                    position: "absolute",
                    left: 12,
                    top: 12,
                    borderRadius: 999,
                    backgroundColor: "rgba(0,0,0,0.68)",
                    paddingHorizontal: 12,
                    paddingVertical: 5,
                  }}
                >
                  <Text style={{ fontSize: 12, fontWeight: "700", color: "#FFFFFF" }}>
                    Playing · {mins}:{secs}
                  </Text>
                </View>
              ) : null}

              <Pressable
                onPress={() => setIsPlaying((prev) => !prev)}
                accessibilityLabel={isPlaying ? "Pause workout video" : "Play workout video"}
                style={[
                  {
                    position: "absolute",
                    bottom: 12,
                    right: 12,
                    width: 52,
                    height: 52,
                    borderRadius: 26,
                    backgroundColor: COLORS.playCrimson,
                    alignItems: "center",
                    justifyContent: "center",
                  },
                  SHADOWS.button,
                ]}
              >
                <Ionicons
                  name={isPlaying ? "pause" : "play"}
                  size={24}
                  color="#FFFFFF"
                  style={{ marginLeft: isPlaying ? 0 : 3 }}
                />
              </Pressable>
            </View>

            <View
              style={{
                marginTop: 16,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                paddingHorizontal: 4,
              }}
            >
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: "700",
                  letterSpacing: 0.8,
                  color: COLORS.slate,
                }}
              >
                DURATION : {video.durationLabel}
              </Text>
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: "700",
                  letterSpacing: 0.8,
                  color: COLORS.slate,
                }}
              >
                INTENSITY: {video.intensity}
              </Text>
            </View>

            <Text
              style={{
                marginTop: 14,
                paddingHorizontal: 8,
                textAlign: "center",
                fontSize: 14,
                lineHeight: 20,
                color: COLORS.slate,
              }}
            >
              {video.description}
            </Text>

            {hasExternalUrl ? (
              <View style={{ marginTop: 12, alignItems: "center" }}>
                <LoadingTouchable
                  loading={openingVideo}
                  spinnerColor={COLORS.navy}
                  onPress={handleOpenVideoLink}
                  accessibilityLabel="Watch external workout video"
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 6,
                    borderRadius: 999,
                    borderWidth: 1,
                    borderColor: COLORS.navy,
                    backgroundColor: "rgba(255,255,255,0.9)",
                    paddingHorizontal: 14,
                    paddingVertical: 7,
                  }}
                >
                  <Ionicons name="open-outline" size={15} color={COLORS.navy} />
                  <Text
                    style={{
                      fontSize: 12.5,
                      fontWeight: "700",
                      color: COLORS.navy,
                    }}
                  >
                    Watch video link
                  </Text>
                </LoadingTouchable>
              </View>
            ) : null}

            {saveError ? (
              <Text
                style={{
                  marginTop: 10,
                  textAlign: "center",
                  fontSize: 12.5,
                  fontWeight: "600",
                  color: "#B91C1C",
                }}
              >
                {saveError}
              </Text>
            ) : null}

            <View
              style={{
                marginTop: 20,
                gap: 12,
                alignItems: "center",
                paddingBottom: 6,
              }}
            >
              <GradientButton
                title={showCelebration ? "LOGGED ✓" : "DONE"}
                loadingTitle="LOGGING..."
                loading={saving}
                variant="yellow"
                onPress={handleDonePress}
                style={{ width: 228 }}
              />
              <GradientButton
                title="VIEW PROGRESS"
                variant="black"
                onPress={() => {
                  onClose();
                  onViewProgress();
                }}
                style={{ width: 228, borderRadius: 26 }}
              />
            </View>

            {showCelebration ? (
              <View
                style={[
                  {
                    position: "absolute",
                    left: 14,
                    right: 14,
                    top: 184,
                    borderRadius: 20,
                    backgroundColor: "#FFFFFF",
                    padding: 18,
                  },
                  SHADOWS.modal,
                ]}
              >
                <Pressable
                  onPress={() => setShowCelebration(false)}
                  accessibilityLabel="Dismiss celebration banner"
                  style={{ position: "absolute", right: 12, top: 10, padding: 4 }}
                >
                  <Ionicons name="close" size={18} color="#475569" />
                </Pressable>

                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <View style={{ marginRight: 16, alignItems: "center" }}>
                    <View
                      style={{
                        width: 46,
                        height: 46,
                        borderRadius: 23,
                        borderWidth: 2,
                        borderColor: COLORS.obsidian,
                        backgroundColor: COLORS.yellow,
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Text style={{ fontSize: 22 }}>😄</Text>
                    </View>
                    <View
                      style={{
                        marginTop: -6,
                        borderRadius: 6,
                        borderWidth: 2,
                        borderColor: COLORS.obsidian,
                        backgroundColor: "#FFFFFF",
                        paddingHorizontal: 8,
                        paddingVertical: 2,
                      }}
                    >
                      <Text
                        style={{
                          textAlign: "center",
                          fontSize: 10,
                          fontWeight: "900",
                          lineHeight: 12,
                          color: COLORS.obsidian,
                        }}
                      >
                        {"WELL\nDONE"}
                      </Text>
                    </View>
                  </View>

                  <View style={{ flex: 1, paddingRight: 12 }}>
                    <Text
                      style={{
                        textAlign: "center",
                        fontSize: 14,
                        fontWeight: "800",
                        lineHeight: 20,
                        color: COLORS.slate,
                      }}
                    >
                      {`FANTASTIC ${firstName}!\nKEEP UP THE EFFORT`}
                    </Text>
                  </View>
                </View>
              </View>
            ) : null}
          </LinearGradient>
        </View>
      </View>
    </Modal>
  );
}
