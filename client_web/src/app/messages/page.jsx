"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { DashboardShell } from "@/components/DashboardShell";
import { LoadingButton, LoadingLink, Spinner } from "@/components/LoadingButton";
import { useAppContext } from "@/context/AppContext";
import { extractApiErrorMessage } from "@/lib/api";
import { resolveSelectedThreadId } from "@/utils/dashboardUtils";

const PRIORITY_BADGE_CLASSES = {
  URGENT: "bg-red-50 text-red-700",
  HIGH: "bg-orange-50 text-orange-700",
  MEDIUM: "bg-blue-50 text-[#0B3575]",
  LOW: "bg-slate-100 text-slate-600",
};

/**
 * WEB15 — Two-pane staff Messages inbox.
 */
function MessagesContent() {
  const searchParams = useSearchParams();
  const requestParam = searchParams.get("request");
  const userParam = searchParams.get("user");
  const queryKey = `${requestParam || ""}|${userParam || ""}`;

  const {
    threads,
    isLoadingData,
    markThreadRead,
    sendMessage,
    resolveHelpRequest,
    reopenHelpRequest,
  } = useAppContext();

  const [manualSelection, setManualSelection] = useState({
    queryKey,
    id: null,
  });
  const [replyText, setReplyText] = useState("");
  const [sending, setSending] = useState(false);
  const [togglingStatus, setTogglingStatus] = useState(false);
  const [actionError, setActionError] = useState("");
  const [markingReadId, setMarkingReadId] = useState(null);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const scopedManualId =
    manualSelection.queryKey === queryKey ? manualSelection.id : null;

  const selectedId = resolveSelectedThreadId(threads, {
    requestParam,
    userParam,
    manualId: scopedManualId,
  });

  const activeThread =
    threads.find((t) => t.id === selectedId) || null;

  async function handleSelectThread(thread) {
    setManualSelection({ queryKey, id: thread.id });
    setActionError("");
    if (thread.unread) {
      setMarkingReadId(thread.id);
      try {
        await markThreadRead(thread.id);
      } catch {
        // Ignore transient read-receipt error
      } finally {
        if (isMountedRef.current) {
          setMarkingReadId((prev) => (prev === thread.id ? null : prev));
        }
      }
    }
  }

  async function handleSend(event) {
    event.preventDefault();
    if (!activeThread || !replyText.trim() || sending) return;
    setActionError("");
    setSending(true);
    try {
      await sendMessage(activeThread.id, replyText);
      if (isMountedRef.current) {
        setReplyText("");
      }
    } catch (err) {
      if (isMountedRef.current) {
        setActionError(
          extractApiErrorMessage(err, "Failed to send reply. Please try again."),
        );
      }
    } finally {
      if (isMountedRef.current) {
        setSending(false);
      }
    }
  }

  async function handleToggleStatus() {
    if (!activeThread || togglingStatus) return;
    setActionError("");
    setTogglingStatus(true);
    try {
      if (activeThread.statusLower === "open") {
        await resolveHelpRequest(activeThread.id);
      } else {
        await reopenHelpRequest(activeThread.id);
      }
    } catch (err) {
      if (isMountedRef.current) {
        setActionError(
          extractApiErrorMessage(err, "Failed to update request status."),
        );
      }
    } finally {
      if (isMountedRef.current) {
        setTogglingStatus(false);
      }
    }
  }

  return (
    <DashboardShell title="Messages">
      <div className="grid grid-cols-1 gap-5 lg:min-h-[540px] lg:grid-cols-[320px_1fr]">
        {/* Left Thread List */}
        <div className="rounded-2xl border border-[#E6ECF5] bg-white p-3 shadow-[0_1px_3px_rgba(11,53,117,0.06)]">
          {isLoadingData && threads.length === 0 ? (
            <div className="flex items-center justify-center gap-2 py-10 text-sm text-[#4B5563]">
              <Spinner size="sm" className="text-[#0B3575]" />
              <span>Loading conversations...</span>
            </div>
          ) : threads.length === 0 ? (
            <p className="py-10 text-center text-sm text-[#6B7280]">
              No conversations yet.
            </p>
          ) : (
            <ul className="space-y-1.5">
              {threads.map((thread) => {
                const isSelected = activeThread?.id === thread.id;
                const priorityClass =
                  PRIORITY_BADGE_CLASSES[thread.priority] ||
                  PRIORITY_BADGE_CLASSES.MEDIUM;
                return (
                  <li key={thread.id}>
                    <button
                      type="button"
                      onClick={() => handleSelectThread(thread)}
                      className={`w-full cursor-pointer rounded-xl px-3.5 py-3 text-left transition-colors ${
                        isSelected
                          ? "bg-[#EAF0FA]"
                          : "hover:bg-[#F5F8FD]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="flex min-w-0 items-center gap-1.5 truncate text-sm font-bold text-[#0B0F19]">
                          <span className="truncate">{thread.userName}</span>
                          {markingReadId === thread.id ? (
                            <Spinner size="xs" className="text-[#0B3575]" />
                          ) : thread.unread ? (
                            <span className="shrink-0 font-bold text-[#0B3575]">
                              (new)
                            </span>
                          ) : null}
                        </p>
                        <span
                          className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                            thread.statusLower === "resolved"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-amber-50 text-amber-800"
                          }`}
                        >
                          {thread.statusLower === "resolved" ? "Resolved" : "Open"}
                        </span>
                      </div>
                      <div className="mt-1 flex items-center gap-1.5">
                        {thread.priority ? (
                          <span
                            className={`rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase ${priorityClass}`}
                          >
                            {thread.priority}
                          </span>
                        ) : null}
                        <p className="truncate text-xs text-[#374151]">
                          {thread.subject || thread.request}
                        </p>
                      </div>
                      <p className="mt-0.5 truncate text-xs text-[#64748B]">
                        {thread.preview}
                      </p>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Right Conversation Panel */}
        <div className="flex min-h-[420px] flex-col rounded-2xl border border-[#E6ECF5] bg-white p-5 shadow-[0_1px_3px_rgba(11,53,117,0.06)]">
          {activeThread ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EDF1F7] pb-3 text-sm">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-[#0B0F19]">
                    {activeThread.userName}
                  </span>
                  <span className="text-[#6B7280]">·</span>
                  <LoadingLink
                    href={`/users/${activeThread.userId}`}
                    className="font-medium text-[#1D4ED8] hover:underline"
                  >
                    Open profile
                  </LoadingLink>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10.5px] font-bold uppercase ${
                      activeThread.statusLower === "resolved"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-amber-50 text-amber-800"
                    }`}
                  >
                    {activeThread.statusLower === "resolved" ? "Resolved" : "Open"}
                  </span>
                  {activeThread.priority ? (
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10.5px] font-semibold uppercase ${
                        PRIORITY_BADGE_CLASSES[activeThread.priority] ||
                        PRIORITY_BADGE_CLASSES.MEDIUM
                      }`}
                    >
                      {activeThread.priority}
                    </span>
                  ) : null}
                </div>

                <LoadingButton
                  type="button"
                  spinnerSize="xs"
                  loading={togglingStatus}
                  loadingText={
                    activeThread.statusLower === "open"
                      ? "Resolving..."
                      : "Reopening..."
                  }
                  onClick={handleToggleStatus}
                  className="cursor-pointer rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-semibold text-[#0B3575] transition-colors hover:bg-[#EAF0FA]"
                >
                  {activeThread.statusLower === "open"
                    ? "Mark resolved"
                    : "Reopen"}
                </LoadingButton>
              </div>

              <div className="flex-1 space-y-3 overflow-y-auto py-4">
                {activeThread.messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${
                      msg.sender === "staff" ? "justify-end" : "justify-start"
                    }`}
                  >
                    <div
                      className={`max-w-[80%] rounded-xl px-4 py-3 text-sm ${
                        msg.sender === "staff"
                          ? "bg-[#0B3575] text-white"
                          : "bg-[#EEF2F9] text-[#0B0F19]"
                      }`}
                    >
                      <p>{msg.text}</p>
                      <p
                        className={`mt-1 text-[11px] ${
                          msg.sender === "staff"
                            ? "text-white/75"
                            : "text-[#6B7280]"
                        }`}
                      >
                        {msg.timestamp}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {actionError ? (
                <div
                  role="alert"
                  className="mb-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-medium text-red-700"
                >
                  {actionError}
                </div>
              ) : null}

              <form
                onSubmit={handleSend}
                className="flex flex-col gap-2.5 pt-2 sm:flex-row sm:items-center"
              >
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => {
                    setReplyText(e.target.value);
                    if (actionError) setActionError("");
                  }}
                  placeholder="Write a reply"
                  aria-label="Write a reply"
                  className="h-11 flex-1 rounded-lg border border-[#374151] bg-white px-3.5 text-sm text-[#0B0F19] outline-none transition-colors focus:border-[#0B3575] focus:ring-2 focus:ring-[#0B3575]/15"
                />
                <LoadingButton
                  type="submit"
                  loading={sending}
                  loadingText="Sending..."
                  disabled={!replyText.trim()}
                  className="h-11 cursor-pointer rounded-lg bg-[#05070F] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#141926]"
                >
                  Send
                </LoadingButton>
              </form>
            </>
          ) : (
            <div className="flex flex-1 items-center justify-center text-sm text-[#6B7280]">
              {isLoadingData
                ? "Loading messages..."
                : "Select a conversation to view messages."}
            </div>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}

export default function MessagesPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F2F5FB] text-sm font-medium text-[#475569]">
          Loading messages...
        </div>
      }
    >
      <MessagesContent />
    </Suspense>
  );
}
