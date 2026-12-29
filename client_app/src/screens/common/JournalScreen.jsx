import React, { useEffect, useRef, useState } from "react";
import { ScrollView, Text, TextInput, View } from "react-native";
import { BottomNavBar } from "../../components/BottomNavBar";
import { GradientButton } from "../../components/GradientButton";
import { ScreenBackground } from "../../components/ScreenBackground";
import { ScreenHeader } from "../../components/ScreenHeader";
import { useAppContext } from "../../context/AppContext";
import { CARD_SURFACE, COLORS, INPUT_STYLE, SHADOWS } from "../../utils/theme";

/**
 * Recovery Journal screen linked from the persistent BottomNavBar ("Journal").
 */
export function JournalScreen({ navigation }) {
  const { journalEntries, addJournalEntry } = useAppContext();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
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

  return (
    <ScreenBackground edges={["top"]}>
      <ScreenHeader title="Journal" onBack={() => navigation.goBack()} />

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 28 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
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
            <Text style={{ marginTop: 6, fontSize: 12, color: "#DC2626" }}>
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

        {journalEntries.map((entry) => (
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
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <Text style={{ fontSize: 15, fontWeight: "700", color: COLORS.ink }}>
                {entry.title}
              </Text>
              <Text style={{ fontSize: 11.5, color: COLORS.muted }}>
                {entry.dateKey}
              </Text>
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
        ))}
      </ScrollView>

      <BottomNavBar navigation={navigation} activeRoute="Journal" />
    </ScreenBackground>
  );
}
