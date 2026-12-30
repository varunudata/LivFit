import React, { useEffect, useRef, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { BottomNavBar } from "../../components/BottomNavBar";
import { GradientButton } from "../../components/GradientButton";
import { LoadingTouchable } from "../../components/LoadingTouchable";
import { ScreenBackground } from "../../components/ScreenBackground";
import { ScreenHeader } from "../../components/ScreenHeader";
import { useAppContext } from "../../context/AppContext";
import { CARD_SURFACE, COLORS, INPUT_STYLE, SHADOWS } from "../../utils/theme";

/**
 * Recovery Journal screen linked from the persistent BottomNavBar ("Journal").
 */
export function JournalScreen({ navigation }) {
  const {
    journalEntries,
    addJournalEntry,
    deleteJournalEntry,
    workspaceRefreshing,
    refreshWorkspace,
  } = useAppContext();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  async function handleAdd() {
    if (submitting) return;
    if (!title.trim() || !body.trim()) {
      setError("Please enter both a title and a note.");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      await addJournalEntry({ title, body });
      if (isMountedRef.current) {
        setTitle("");
        setBody("");
      }
    } catch {
      if (isMountedRef.current) {
        setError("Could not save note. Please try again.");
      }
    } finally {
      if (isMountedRef.current) {
        setSubmitting(false);
      }
    }
  }

  function handleConfirmDelete(entry) {
    if (deletingId) return;
    Alert.alert(
      "Delete note",
      `Remove "${entry.title}" from your recovery journal?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            setError("");
            setDeletingId(entry.id);
            try {
              await deleteJournalEntry(entry.id);
            } catch {
              if (isMountedRef.current) {
                setError("Could not delete note. Please try again.");
              }
            } finally {
              if (isMountedRef.current) {
                setDeletingId((prev) => (prev === entry.id ? null : prev));
              }
            }
          },
        },
      ],
    );
  }

  return (
    <ScreenBackground edges={["top"]}>
      <ScreenHeader title="Journal" onBack={() => navigation.goBack()} />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 28 }}
          keyboardShouldPersistTaps="handled"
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
          <View
            style={[
              {
                marginBottom: 16,
                borderRadius: 16,
                padding: 16,
              },
              CARD_SURFACE,
              SHADOWS.card,
            ]}
          >
            <Text
              style={{
                marginBottom: 10,
                fontSize: 15,
                fontWeight: "800",
                color: COLORS.navy,
              }}
            >
              New recovery note
            </Text>
            <TextInput
              value={title}
              onChangeText={(t) => {
                setTitle(t);
                if (error) setError("");
              }}
              placeholder="Title (e.g., Afternoon walk)"
              placeholderTextColor="#94A3B8"
              accessibilityLabel="Recovery note title"
              style={[
                {
                  marginBottom: 10,
                  height: 46,
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: COLORS.inputBorder,
                  backgroundColor: "#FFFFFF",
                  paddingHorizontal: 14,
                  fontSize: 14,
                  color: COLORS.ink,
                },
                INPUT_STYLE,
              ]}
            />
            <TextInput
              value={body}
              onChangeText={(t) => {
                setBody(t);
                if (error) setError("");
              }}
              placeholder="How did you feel today?"
              placeholderTextColor="#94A3B8"
              accessibilityLabel="Recovery note details"
              multiline
              numberOfLines={3}
              textAlignVertical="top"
              style={{
                minHeight: 90,
                borderRadius: 12,
                borderWidth: 1,
                borderColor: COLORS.inputBorder,
                backgroundColor: "#FFFFFF",
                padding: 12,
                fontSize: 14,
                color: COLORS.ink,
              }}
            />
            {error ? (
              <Text
                accessibilityRole="alert"
                style={{ marginTop: 6, fontSize: 12, color: "#DC2626" }}
              >
                {error}
              </Text>
            ) : null}
            <GradientButton
              title="Save entry"
              loadingTitle="Saving..."
              loading={submitting}
              variant="black"
              onPress={handleAdd}
              style={{ marginTop: 14 }}
            />
          </View>

          {journalEntries.length === 0 ? (
            <View
              style={[
                {
                  alignItems: "center",
                  borderRadius: 16,
                  padding: 24,
                },
                CARD_SURFACE,
                SHADOWS.card,
              ]}
            >
              <Ionicons name="book-outline" size={32} color="#94A3B8" />
              <Text
                style={{
                  marginTop: 10,
                  fontSize: 15,
                  fontWeight: "700",
                  color: COLORS.ink,
                }}
              >
                No recovery notes yet
              </Text>
              <Text
                style={{
                  marginTop: 4,
                  textAlign: "center",
                  fontSize: 13,
                  color: COLORS.muted,
                }}
              >
                Save daily reflections above to track your recovery over time.
              </Text>
            </View>
          ) : (
            journalEntries.map((entry) => (
              <View
                key={entry.id}
                style={[
                  {
                    marginBottom: 12,
                    borderRadius: 16,
                    padding: 16,
                  },
                  CARD_SURFACE,
                  SHADOWS.card,
                ]}
              >
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "flex-start",
                    justifyContent: "space-between",
                    gap: 8,
                  }}
                >
                  <Text
                    style={{
                      flex: 1,
                      fontSize: 15,
                      fontWeight: "700",
                      color: COLORS.ink,
                    }}
                  >
                    {entry.title}
                  </Text>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                    <Text style={{ fontSize: 11.5, color: COLORS.muted }}>
                      {entry.dateKey}
                    </Text>
                    <LoadingTouchable
                      loading={deletingId === entry.id}
                      replaceContent
                      spinnerColor="#DC2626"
                      onPress={() => handleConfirmDelete(entry)}
                      accessibilityLabel={`Delete note ${entry.title}`}
                      style={{ padding: 4 }}
                    >
                      <Ionicons name="trash-outline" size={17} color="#DC2626" />
                    </LoadingTouchable>
                  </View>
                </View>
                <Text
                  style={{
                    marginTop: 6,
                    fontSize: 13.5,
                    lineHeight: 20,
                    color: COLORS.muted,
                  }}
                >
                  {entry.body}
                </Text>
              </View>
            ))
          )}
        </ScrollView>
      </KeyboardAvoidingView>

      <BottomNavBar navigation={navigation} activeRoute="Journal" />
    </ScreenBackground>
  );
}
