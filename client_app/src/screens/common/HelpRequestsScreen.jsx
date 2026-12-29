import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { BottomNavBar } from "../../components/BottomNavBar";
import { GradientButton } from "../../components/GradientButton";
import { LoadingTouchable } from "../../components/LoadingTouchable";
import { ScreenBackground } from "../../components/ScreenBackground";
import { ScreenHeader } from "../../components/ScreenHeader";
import { useAppContext } from "../../context/AppContext";
import { extractApiErrorMessage } from "../../services/api";
import {
  formatHelpTimestamp,
  getPriorityMeta,
  getStatusMeta,
} from "../../utils/helpRequestUtils";
import { CARD_SURFACE, COLORS, INPUT_STYLE, SHADOWS } from "../../utils/theme";
import {
  createHelpRequestSchema,
  HELP_PRIORITIES,
  replyHelpRequestSchema,
} from "../../validators/helpRequest.validator";

const STATUS_FILTERS = [
  { key: "ALL", label: "All" },
  { key: "OPEN", label: "Open" },
  { key: "RESOLVED", label: "Resolved" },
];

/**
 * Help & Support screen shared by both Donors and Recipients.
 * Wired to GET/POST /api/help-requests and POST /api/help-requests/:id/messages.
 */
export function HelpRequestsScreen({ navigation }) {
  const {
    helpRequests,
    helpRequestsLoading,
    helpRequestsError,
    refreshHelpRequests,
    createHelpRequest,
    replyToHelpRequest,
  } = useAppContext();

  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [priority, setPriority] = useState("MEDIUM");
  const [formErrors, setFormErrors] = useState({});
  const [formServerError, setFormServerError] = useState("");
  const [successBanner, setSuccessBanner] = useState("");
  const [creating, setCreating] = useState(false);

  const [statusFilter, setStatusFilter] = useState("ALL");
  const [refreshing, setRefreshing] = useState(false);
  const [replyDrafts, setReplyDrafts] = useState({});
  const [replyErrors, setReplyErrors] = useState({});
  const [replyingId, setReplyingId] = useState(null);

  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    refreshHelpRequests().catch(() => {});
  }, [refreshHelpRequests]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await refreshHelpRequests();
    } catch {
      // Context sets helpRequestsError
    } finally {
      if (isMountedRef.current) {
        setRefreshing(false);
      }
    }
  }, [refreshHelpRequests]);

  async function handleCreate() {
    if (creating) return;
    setFormServerError("");
    setSuccessBanner("");

    const parsed = createHelpRequestSchema.safeParse({
      subject,
      body,
      priority,
    });
    if (!parsed.success) {
      const flat = parsed.error.flatten().fieldErrors;
      setFormErrors({
        subject: flat.subject?.[0],
        body: flat.body?.[0],
        priority: flat.priority?.[0],
      });
      return;
    }

    setFormErrors({});
    setCreating(true);
    try {
      await createHelpRequest(parsed.data);
      if (isMountedRef.current) {
        setSubject("");
        setBody("");
        setPriority("MEDIUM");
        setSuccessBanner("Your request has been sent to your care team.");
      }
    } catch (err) {
      if (isMountedRef.current) {
        setFormServerError(
          extractApiErrorMessage(err, "Could not submit help request."),
        );
      }
    } finally {
      if (isMountedRef.current) {
        setCreating(false);
      }
    }
  }

  async function handleReply(requestId) {
    if (replyingId) return;
    const rawDraft = replyDrafts[requestId] || "";
    const parsed = replyHelpRequestSchema.safeParse({ body: rawDraft });
    if (!parsed.success) {
      setReplyErrors((prev) => ({
        ...prev,
        [requestId]:
          parsed.error.flatten().fieldErrors.body?.[0] || "Reply cannot be empty",
      }));
      return;
    }

    setReplyErrors((prev) => ({ ...prev, [requestId]: undefined }));
    setReplyingId(requestId);
    try {
      await replyToHelpRequest(requestId, parsed.data.body);
      if (isMountedRef.current) {
        setReplyDrafts((prev) => ({ ...prev, [requestId]: "" }));
      }
    } catch (err) {
      if (isMountedRef.current) {
        setReplyErrors((prev) => ({
          ...prev,
          [requestId]: extractApiErrorMessage(
            err,
            "Could not send reply. Please try again.",
          ),
        }));
      }
    } finally {
      if (isMountedRef.current) {
        setReplyingId((prev) => (prev === requestId ? null : prev));
      }
    }
  }

  const filteredRequests = helpRequests.filter((req) => {
    if (statusFilter === "OPEN") return !req.isResolved;
    if (statusFilter === "RESOLVED") return req.isResolved;
    return true;
  });

  const openCount = helpRequests.filter((req) => !req.isResolved).length;

  return (
    <ScreenBackground edges={["top"]}>
      <ScreenHeader
        title="Help & Support"
        onBack={() => navigation.goBack()}
        rightElement={
          <LoadingTouchable
            loading={refreshing || helpRequestsLoading}
            replaceContent
            spinnerColor={COLORS.navy}
            onPress={handleRefresh}
            accessibilityLabel="Refresh help requests"
            style={[
              {
                width: 38,
                height: 38,
                borderRadius: 12,
                alignItems: "center",
                justifyContent: "center",
              },
              CARD_SURFACE,
              SHADOWS.card,
            ]}
          >
            <Ionicons name="refresh-outline" size={20} color={COLORS.navy} />
          </LoadingTouchable>
        }
      />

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
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={COLORS.navy}
              colors={[COLORS.navy]}
            />
          }
        >
          {/* Create Request Card */}
          <View
            style={[
              {
                marginBottom: 18,
                borderRadius: 16,
                padding: 16,
              },
              CARD_SURFACE,
              SHADOWS.card,
            ]}
          >
            <Text
              style={{
                fontSize: 16,
                fontWeight: "800",
                color: COLORS.navy,
              }}
            >
              Ask your care team
            </Text>
            <Text
              style={{
                marginTop: 4,
                marginBottom: 12,
                fontSize: 13,
                color: COLORS.muted,
              }}
            >
              Send a question about your diet, workouts, or recovery.
            </Text>

            <Text
              style={{
                marginBottom: 5,
                fontSize: 12.5,
                fontWeight: "700",
                color: COLORS.slate,
              }}
            >
              Subject
            </Text>
            <TextInput
              value={subject}
              onChangeText={(t) => {
                setSubject(t);
                setSuccessBanner("");
                if (formErrors.subject) {
                  setFormErrors((p) => ({ ...p, subject: undefined }));
                }
              }}
              placeholder="e.g. Diet question or workout soreness"
              placeholderTextColor="#94A3B8"
              style={[
                {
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
            {formErrors.subject ? (
              <Text style={{ marginTop: 4, fontSize: 12, color: "#DC2626" }}>
                {formErrors.subject}
              </Text>
            ) : null}

            <Text
              style={{
                marginTop: 12,
                marginBottom: 5,
                fontSize: 12.5,
                fontWeight: "700",
                color: COLORS.slate,
              }}
            >
              Message
            </Text>
            <TextInput
              value={body}
              onChangeText={(t) => {
                setBody(t);
                setSuccessBanner("");
                if (formErrors.body) {
                  setFormErrors((p) => ({ ...p, body: undefined }));
                }
              }}
              placeholder="Describe how our care team can help..."
              placeholderTextColor="#94A3B8"
              multiline
              numberOfLines={3}
              textAlignVertical="top"
              style={{
                minHeight: 88,
                borderRadius: 12,
                borderWidth: 1,
                borderColor: COLORS.inputBorder,
                backgroundColor: "#FFFFFF",
                padding: 12,
                fontSize: 14,
                color: COLORS.ink,
              }}
            />
            {formErrors.body ? (
              <Text style={{ marginTop: 4, fontSize: 12, color: "#DC2626" }}>
                {formErrors.body}
              </Text>
            ) : null}

            <Text
              style={{
                marginTop: 12,
                marginBottom: 6,
                fontSize: 12.5,
                fontWeight: "700",
                color: COLORS.slate,
              }}
            >
              Priority
            </Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
              {HELP_PRIORITIES.map((option) => {
                const selected = priority === option;
                return (
                  <TouchableOpacity
                    key={option}
                    activeOpacity={0.82}
                    onPress={() => setPriority(option)}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    style={{
                      flex: 1,
                      minWidth: 68,
                      height: 36,
                      borderRadius: 10,
                      borderWidth: 1,
                      borderColor: selected ? COLORS.navy : COLORS.inputBorder,
                      backgroundColor: selected ? COLORS.navy : "#FFFFFF",
                      alignItems: "center",
                      justifyContent: "center",
                      paddingHorizontal: 6,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 11.5,
                        fontWeight: "700",
                        color: selected ? "#FFFFFF" : COLORS.slate,
                      }}
                    >
                      {option}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {formServerError ? (
              <View
                style={{
                  marginTop: 12,
                  borderRadius: 10,
                  borderWidth: 1,
                  borderColor: "#FECACA",
                  backgroundColor: "#FEF2F2",
                  paddingHorizontal: 12,
                  paddingVertical: 9,
                }}
              >
                <Text style={{ fontSize: 12.5, color: "#B91C1C" }}>
                  {formServerError}
                </Text>
              </View>
            ) : null}

            {successBanner ? (
              <View
                style={{
                  marginTop: 12,
                  borderRadius: 10,
                  borderWidth: 1,
                  borderColor: "#A7F3D0",
                  backgroundColor: "#ECFDF5",
                  paddingHorizontal: 12,
                  paddingVertical: 9,
                }}
              >
                <Text
                  style={{ fontSize: 12.5, fontWeight: "700", color: "#047857" }}
                >
                  {successBanner}
                </Text>
              </View>
            ) : null}

            <GradientButton
              title="Submit request"
              loadingTitle="Sending..."
              loading={creating}
              variant="black"
              onPress={handleCreate}
              style={{ marginTop: 16 }}
            />
          </View>

          {/* Existing Requests Header & Status Filter */}
          <View
            style={{
              marginBottom: 10,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Text style={{ fontSize: 17, fontWeight: "800", color: COLORS.navy }}>
              My requests ({helpRequests.length})
            </Text>
            {openCount > 0 ? (
              <Text style={{ fontSize: 12.5, fontWeight: "600", color: COLORS.muted }}>
                {openCount} open
              </Text>
            ) : null}
          </View>

          <View style={{ marginBottom: 14, flexDirection: "row", gap: 8 }}>
            {STATUS_FILTERS.map((filter) => {
              const active = statusFilter === filter.key;
              return (
                <TouchableOpacity
                  key={filter.key}
                  activeOpacity={0.82}
                  onPress={() => setStatusFilter(filter.key)}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: active }}
                  style={{
                    height: 36,
                    paddingHorizontal: 16,
                    borderRadius: 10,
                    backgroundColor: active ? COLORS.navy : "#FFFFFF",
                    borderWidth: active ? 0 : 1,
                    borderColor: COLORS.cardBorder,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text
                    style={{
                      fontSize: 13,
                      fontWeight: "700",
                      color: active ? "#FFFFFF" : COLORS.navy,
                    }}
                  >
                    {filter.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Error Banner */}
          {helpRequestsError ? (
            <View
              style={{
                marginBottom: 14,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 10,
                borderRadius: 12,
                borderWidth: 1,
                borderColor: "#FECACA",
                backgroundColor: "#FEF2F2",
                paddingHorizontal: 14,
                paddingVertical: 11,
              }}
            >
              <Text style={{ flex: 1, fontSize: 12.5, color: "#B91C1C" }}>
                {helpRequestsError}
              </Text>
              <LoadingTouchable
                loading={refreshing || helpRequestsLoading}
                spinnerColor="#B91C1C"
                onPress={handleRefresh}
                style={{
                  borderRadius: 8,
                  backgroundColor: "#FFFFFF",
                  paddingHorizontal: 12,
                  paddingVertical: 6,
                }}
              >
                <Text
                  style={{ fontSize: 12, fontWeight: "700", color: "#B91C1C" }}
                >
                  Retry
                </Text>
              </LoadingTouchable>
            </View>
          ) : null}

          {/* Initial Loading State */}
          {helpRequestsLoading && helpRequests.length === 0 ? (
            <View
              style={[
                {
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: 16,
                  padding: 28,
                },
                CARD_SURFACE,
                SHADOWS.card,
              ]}
            >
              <ActivityIndicator size="small" color={COLORS.navy} />
              <Text style={{ marginTop: 10, fontSize: 13, color: COLORS.muted }}>
                Loading your requests...
              </Text>
            </View>
          ) : null}

          {/* Empty State */}
          {!helpRequestsLoading && filteredRequests.length === 0 ? (
            <View
              style={[
                {
                  alignItems: "center",
                  borderRadius: 16,
                  padding: 26,
                },
                CARD_SURFACE,
                SHADOWS.card,
              ]}
            >
              <Ionicons name="chatbubbles-outline" size={34} color="#94A3B8" />
              <Text
                style={{
                  marginTop: 10,
                  fontSize: 15,
                  fontWeight: "700",
                  color: COLORS.ink,
                }}
              >
                {statusFilter === "ALL"
                  ? "No help requests yet"
                  : `No ${statusFilter.toLowerCase()} requests`}
              </Text>
              <Text
                style={{
                  marginTop: 4,
                  textAlign: "center",
                  fontSize: 13,
                  color: COLORS.muted,
                }}
              >
                Use the form above whenever you want guidance from your care team.
              </Text>
            </View>
          ) : null}

          {/* Request Conversation Cards */}
          {filteredRequests.map((req) => {
            const statusMeta = getStatusMeta(req.status);
            const priorityMeta = getPriorityMeta(req.priority);
            const draft = replyDrafts[req.id] || "";
            const replyError = replyErrors[req.id];
            const isReplying = replyingId === req.id;

            return (
              <View
                key={req.id}
                style={[
                  {
                    marginBottom: 14,
                    borderRadius: 16,
                    padding: 16,
                  },
                  CARD_SURFACE,
                  SHADOWS.card,
                ]}
              >
                {/* Request Header */}
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "flex-start",
                    justifyContent: "space-between",
                    gap: 10,
                  }}
                >
                  <Text
                    style={{
                      flex: 1,
                      fontSize: 15.5,
                      fontWeight: "800",
                      color: COLORS.ink,
                    }}
                  >
                    {req.subject}
                  </Text>
                  <View
                    style={{
                      borderRadius: 999,
                      backgroundColor: statusMeta.bgColor,
                      paddingHorizontal: 10,
                      paddingVertical: 4,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 10.5,
                        fontWeight: "800",
                        color: statusMeta.textColor,
                        letterSpacing: 0.5,
                      }}
                    >
                      {statusMeta.label}
                    </Text>
                  </View>
                </View>

                <View
                  style={{
                    marginTop: 6,
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 8,
                  }}
                >
                  <View
                    style={{
                      borderRadius: 6,
                      backgroundColor: priorityMeta.bgColor,
                      paddingHorizontal: 8,
                      paddingVertical: 2,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 10,
                        fontWeight: "700",
                        color: priorityMeta.textColor,
                      }}
                    >
                      {priorityMeta.label}
                    </Text>
                  </View>
                  <Text style={{ fontSize: 11.5, color: COLORS.muted }}>
                    {formatHelpTimestamp(req.updatedAt || req.createdAt)}
                  </Text>
                </View>

                {/* Conversation Thread */}
                <View
                  style={{
                    marginTop: 12,
                    borderTopWidth: 1,
                    borderTopColor: "#EDF1F7",
                    paddingTop: 12,
                    gap: 10,
                  }}
                >
                  {req.messages.length === 0 ? (
                    <Text style={{ fontSize: 13, color: COLORS.muted }}>
                      No messages yet.
                    </Text>
                  ) : (
                    req.messages.map((msg) => {
                      const isStaff = Boolean(msg.isStaff);
                      return (
                        <View
                          key={msg.id}
                          style={{
                            alignItems: isStaff ? "flex-start" : "flex-end",
                          }}
                        >
                          <View
                            style={{
                              maxWidth: "88%",
                              borderRadius: 14,
                              paddingHorizontal: 13,
                              paddingVertical: 10,
                              backgroundColor: isStaff
                                ? "#EAF0FA"
                                : COLORS.navy,
                              borderWidth: isStaff ? 1 : 0,
                              borderColor: isStaff ? "#BFDBFE" : "transparent",
                            }}
                          >
                            <Text
                              style={{
                                fontSize: 11,
                                fontWeight: "700",
                                color: isStaff ? COLORS.navy : "#BFDBFE",
                                marginBottom: 3,
                              }}
                            >
                              {isStaff
                                ? `Care team · ${msg.senderName}`
                                : "You"}
                            </Text>
                            <Text
                              style={{
                                fontSize: 13.5,
                                lineHeight: 19,
                                color: isStaff ? COLORS.ink : "#FFFFFF",
                              }}
                            >
                              {msg.body}
                            </Text>
                            {msg.createdAt ? (
                              <Text
                                style={{
                                  marginTop: 4,
                                  fontSize: 10.5,
                                  color: isStaff
                                    ? COLORS.muted
                                    : "rgba(255,255,255,0.75)",
                                }}
                              >
                                {formatHelpTimestamp(msg.createdAt)}
                              </Text>
                            ) : null}
                          </View>
                        </View>
                      );
                    })
                  )}
                </View>

                {/* Follow-up Reply Form */}
                <View
                  style={{
                    marginTop: 12,
                    borderTopWidth: 1,
                    borderTopColor: "#EDF1F7",
                    paddingTop: 12,
                  }}
                >
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 8,
                    }}
                  >
                    <TextInput
                      value={draft}
                      onChangeText={(t) => {
                        setReplyDrafts((prev) => ({ ...prev, [req.id]: t }));
                        if (replyError) {
                          setReplyErrors((prev) => ({
                            ...prev,
                            [req.id]: undefined,
                          }));
                        }
                      }}
                      placeholder="Write a follow-up message..."
                      placeholderTextColor="#94A3B8"
                      editable={!isReplying}
                      style={[
                        {
                          flex: 1,
                          height: 44,
                          borderRadius: 10,
                          borderWidth: 1,
                          borderColor: COLORS.inputBorder,
                          backgroundColor: "#FFFFFF",
                          paddingHorizontal: 12,
                          fontSize: 13.5,
                          color: COLORS.ink,
                        },
                        INPUT_STYLE,
                      ]}
                    />
                    <LoadingTouchable
                      loading={isReplying}
                      disabled={Boolean(replyingId && replyingId !== req.id)}
                      spinnerColor="#FFFFFF"
                      replaceContent
                      onPress={() => handleReply(req.id)}
                      accessibilityLabel={`Send reply to ${req.subject}`}
                      style={{
                        height: 44,
                        minWidth: 72,
                        borderRadius: 10,
                        backgroundColor: COLORS.navy,
                        alignItems: "center",
                        justifyContent: "center",
                        paddingHorizontal: 14,
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 13,
                          fontWeight: "700",
                          color: "#FFFFFF",
                        }}
                      >
                        Send
                      </Text>
                    </LoadingTouchable>
                  </View>
                  {replyError ? (
                    <Text style={{ marginTop: 4, fontSize: 12, color: "#DC2626" }}>
                      {replyError}
                    </Text>
                  ) : null}
                </View>
              </View>
            );
          })}
        </ScrollView>
      </KeyboardAvoidingView>

      <BottomNavBar navigation={navigation} activeRoute="HomeDashboard" />
    </ScreenBackground>
  );
}
