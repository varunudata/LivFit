import React, { useRef, useState } from "react";
import {
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LoadingTouchable } from "../../components/LoadingTouchable";
import { ScreenBackground } from "../../components/ScreenBackground";
import { ScreenHeader } from "../../components/ScreenHeader";
import { WorkoutFilterModal } from "../../components/WorkoutFilterModal";
import { WorkoutVideoModal } from "../../components/WorkoutVideoModal";
import { useAppContext } from "../../context/AppContext";
import { useNavLoading } from "../../hooks/useNavLoading";
import { WORKOUT_CATEGORIES } from "../../data/mockWorkouts";
import { APP_IMAGES } from "../../utils/assets";
import { CARD_SURFACE, COLORS, INPUT_STYLE, SHADOWS } from "../../utils/theme";
import {
  computeWeeklyStreak,
  filterWorkouts,
} from "../../utils/workoutCalculations";

/**
 * 15-0-WB02 — Workout library (updated), plus:
 * - 15-1-WB03 (Filters modal)
 * - 16-0-WB04 (Video player modal)
 * - 16-1-WB05 (Workout completed celebration overlay)
 */
export function WorkoutLibraryScreen({ navigation }) {
  const { navigatingKey, navigateWithLoading } = useNavLoading(navigation);
  const {
    user,
    workoutVideos,
    workoutHistory,
    workoutGoals,
    workspaceRefreshing,
    refreshWorkspace,
    logCompletedWorkout,
  } = useAppContext();

  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({
    duration: null,
    intensity: null,
    postOpStage: null,
  });
  const [filtersVisible, setFiltersVisible] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const carouselRefs = useRef({});

  const streak = computeWeeklyStreak(workoutHistory);
  const filteredVideos = filterWorkouts(workoutVideos, { search, ...filters });
  const activeFilterCount = Object.values(filters).filter(Boolean).length;

  function clearAllFilters() {
    setSearch("");
    setFilters({ duration: null, intensity: null, postOpStage: null });
  }

  return (
    <ScreenBackground>
      <ScreenHeader
        title="Start workout"
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 36 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={workspaceRefreshing}
            onRefresh={refreshWorkspace}
            tintColor={COLORS.navy}
            colors={[COLORS.navy]}
          />
        }
      >
        {/* Weekly streak card */}
        <View
          style={[
            {
              borderRadius: 18,
              padding: 16,
            },
            CARD_SURFACE,
            SHADOWS.card,
          ]}
        >
          <View
            style={{
              marginBottom: 12,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Text style={{ fontSize: 15, fontWeight: "800", color: COLORS.ink }}>
              This week: {streak.completedCount} of {workoutGoals.weeklyWorkouts}{" "}
              workouts
            </Text>
            <LoadingTouchable
              spinnerColor={COLORS.navy}
              loading={navigatingKey === "WorkoutProgress"}
              onPress={() =>
                navigateWithLoading("WorkoutProgress", () =>
                  navigation.navigate("WorkoutProgress"),
                )
              }
              style={{ paddingVertical: 2 }}
            >
              <Text style={{ fontSize: 14, fontWeight: "600", color: COLORS.ink }}>
                Progress ›
              </Text>
            </LoadingTouchable>
          </View>

          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              gap: 6,
            }}
          >
            {streak.days.map((day) => (
              <View
                key={day.dateKey}
                style={{
                  flex: 1,
                  alignItems: "center",
                  borderRadius: 12,
                  paddingVertical: 10,
                  backgroundColor: day.completed
                    ? COLORS.navy
                    : COLORS.mutedTile,
                }}
              >
                <Text
                  style={{
                    fontSize: 11.5,
                    fontWeight: "700",
                    color: day.completed ? "#FFFFFF" : COLORS.slate,
                  }}
                >
                  {day.label}
                </Text>
                <Text
                  style={{
                    marginTop: 4,
                    fontSize: 13,
                    fontWeight: "700",
                    color: day.completed ? "#FFFFFF" : COLORS.muted,
                  }}
                >
                  {day.completed ? "✓" : "—"}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Search + Filters row */}
        <View
          style={{
            marginTop: 16,
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
          }}
        >
          <View
            style={[
              {
                flex: 1,
                height: 48,
                flexDirection: "row",
                alignItems: "center",
                borderRadius: 24,
                borderWidth: 1,
                borderColor: COLORS.inputBorder,
                backgroundColor: "#FFFFFF",
                paddingHorizontal: 16,
              },
            ]}
          >
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Search workouts"
              placeholderTextColor="#64748B"
              accessibilityLabel="Search workouts"
              style={[
                {
                  flex: 1,
                  height: 46,
                  fontSize: 14,
                  color: COLORS.ink,
                },
                INPUT_STYLE,
              ]}
            />
            {search.length > 0 ? (
              <Pressable
                onPress={() => setSearch("")}
                accessibilityLabel="Clear workout search"
                style={{ paddingLeft: 6 }}
              >
                <Ionicons name="close-circle" size={18} color="#94A3B8" />
              </Pressable>
            ) : null}
          </View>

          <LoadingTouchable
            activeOpacity={0.86}
            spinnerColor="#FFFFFF"
            onPress={() => setFiltersVisible(true)}
            style={[
              {
                height: 48,
                borderRadius: 14,
                backgroundColor: COLORS.navy,
                paddingHorizontal: 18,
                alignItems: "center",
                justifyContent: "center",
              },
              SHADOWS.button,
            ]}
          >
            <Text style={{ fontSize: 14, fontWeight: "800", color: "#FFFFFF" }}>
              Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
            </Text>
          </LoadingTouchable>
        </View>

        {/* Active filter summary chip */}
        {activeFilterCount > 0 ? (
          <View
            style={[
              {
                marginTop: 10,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                borderRadius: 12,
                paddingHorizontal: 14,
                paddingVertical: 10,
              },
              CARD_SURFACE,
              SHADOWS.card,
            ]}
          >
            <Text style={{ fontSize: 12.5, color: COLORS.slate, flex: 1 }}>
              Active:{" "}
              {[
                filters.duration && `${filters.duration} mins`,
                filters.intensity,
                filters.postOpStage && filters.postOpStage.replace("_", " "),
              ]
                .filter(Boolean)
                .join(" · ")}
            </Text>
            <Pressable onPress={clearAllFilters} style={{ paddingLeft: 10 }}>
              <Text
                style={{ fontSize: 12.5, fontWeight: "700", color: COLORS.link }}
              >
                Clear
              </Text>
            </Pressable>
          </View>
        ) : null}

        {/* Empty state */}
        {filteredVideos.length === 0 ? (
          <View
            style={[
              {
                marginTop: 24,
                alignItems: "center",
                borderRadius: 18,
                padding: 26,
              },
              CARD_SURFACE,
              SHADOWS.card,
            ]}
          >
            <Ionicons name="barbell-outline" size={38} color="#94A3B8" />
            <Text
              style={{
                marginTop: 10,
                fontSize: 16,
                fontWeight: "700",
                color: COLORS.ink,
              }}
            >
              {workoutVideos.length === 0
                ? "No workout videos yet"
                : "No matching workouts"}
            </Text>
            <Text
              style={{
                marginTop: 6,
                textAlign: "center",
                fontSize: 13,
                color: COLORS.muted,
              }}
            >
              {workoutVideos.length === 0
                ? "Pull down to refresh or check back after your care team adds guided videos."
                : "Try adjusting your search or filter selections."}
            </Text>
            {workoutVideos.length === 0 ? (
              <LoadingTouchable
                loading={workspaceRefreshing}
                spinnerColor="#FFFFFF"
                onPress={refreshWorkspace}
                style={{
                  marginTop: 16,
                  borderRadius: 12,
                  backgroundColor: COLORS.navy,
                  paddingHorizontal: 18,
                  paddingVertical: 10,
                }}
              >
                <Text style={{ fontSize: 13, fontWeight: "700", color: "#FFFFFF" }}>
                  Refresh library
                </Text>
              </LoadingTouchable>
            ) : (
              <Pressable
                onPress={clearAllFilters}
                style={{
                  marginTop: 16,
                  borderRadius: 12,
                  backgroundColor: COLORS.navy,
                  paddingHorizontal: 18,
                  paddingVertical: 10,
                }}
              >
                <Text style={{ fontSize: 13, fontWeight: "700", color: "#FFFFFF" }}>
                  Reset filters
                </Text>
              </Pressable>
            )}
          </View>
        ) : (
          WORKOUT_CATEGORIES.map((category) => {
            const items = filteredVideos.filter(
              (v) => v.category === category.key,
            );
            if (items.length === 0) return null;

            return (
              <View key={category.key} style={{ marginTop: 22 }}>
                <View
                  style={{
                    marginBottom: 12,
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <Text
                    style={{
                      fontSize: 18,
                      fontWeight: "800",
                      color: COLORS.ink,
                    }}
                  >
                    {category.label}
                  </Text>
                  <Text
                    style={{
                      fontSize: 13,
                      fontWeight: "600",
                      color: COLORS.navy,
                    }}
                  >
                    Swipe left for more ›
                  </Text>
                </View>

                <View style={{ position: "relative" }}>
                  <ScrollView
                    ref={(ref) => {
                      carouselRefs.current[category.key] = ref;
                    }}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ gap: 14, paddingRight: 34 }}
                  >
                    {items.map((video) => (
                      <Pressable
                        key={video.id}
                        onPress={() => setSelectedVideo(video)}
                        style={{ width: 168 }}
                      >
                        <View
                          style={[
                            {
                              width: 168,
                              height: 168,
                              borderRadius: 18,
                              overflow: "hidden",
                              backgroundColor: "#E2E8F0",
                            },
                            SHADOWS.card,
                          ]}
                        >
                          <Image
                            source={
                              APP_IMAGES[video.imageKey] || APP_IMAGES.dumbbells
                            }
                            style={{ width: "100%", height: "100%" }}
                            resizeMode="cover"
                          />
                        </View>
                        <Text
                          numberOfLines={2}
                          style={{
                            marginTop: 8,
                            textAlign: "center",
                            fontSize: 13,
                            fontWeight: "600",
                            color: COLORS.ink,
                          }}
                        >
                          {video.cardTitle}
                        </Text>
                      </Pressable>
                    ))}
                  </ScrollView>

                  {items.length > 2 ? (
                    <Pressable
                      onPress={() =>
                        carouselRefs.current[category.key]?.scrollTo({
                          x: 182,
                          animated: true,
                        })
                      }
                      accessibilityLabel={`Scroll ${category.label} workouts`}
                      style={[
                        {
                          position: "absolute",
                          right: 0,
                          top: 63,
                          width: 42,
                          height: 42,
                          borderRadius: 21,
                          backgroundColor: COLORS.navy,
                          alignItems: "center",
                          justifyContent: "center",
                        },
                        SHADOWS.button,
                      ]}
                    >
                      <Ionicons
                        name="chevron-forward"
                        size={22}
                        color="#FFFFFF"
                      />
                    </Pressable>
                  ) : null}
                </View>
              </View>
            );
          })
        )}
      </ScrollView>

      <WorkoutFilterModal
        visible={filtersVisible}
        filters={filters}
        onApply={(nextFilters) => {
          setFilters(nextFilters);
          setFiltersVisible(false);
        }}
        onClose={() => setFiltersVisible(false)}
      />

      <WorkoutVideoModal
        visible={Boolean(selectedVideo)}
        video={selectedVideo}
        userName={user?.fullName}
        onMarkDone={async (video) => {
          await logCompletedWorkout(video);
        }}
        onViewProgress={() => navigation.navigate("WorkoutProgress")}
        onClose={() => setSelectedVideo(null)}
      />
    </ScreenBackground>
  );
}
