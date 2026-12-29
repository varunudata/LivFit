"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { DashboardShell } from "@/components/DashboardShell";
import { LoadingButton, LoadingLink, Spinner } from "@/components/LoadingButton";
import { useAppContext } from "@/context/AppContext";

/**
 * WEB15 — Two-pane staff Messages inbox.
 */
function MessagesContent() {
  const searchParams = useSearchParams();
  const initialUserParam = searchParams.get("user");
  const { threads, markThreadRead, sendMessage } = useAppContext();

  const initialThreadId =
    threads.find((t) => t.userId === initialUserParam)?.id || threads[0]?.id;

  const [selectedId, setSelectedId] = useState(initialThreadId);
  const [replyText, setReplyText] = useState("");
  const [sending, setSending] = useState(false);
  const [markingReadId, setMarkingReadId] = useState(null);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const activeThread =
    threads.find((t) => t.id === selectedId) || threads[0] || null;

  async function handleSelectThread(thread) {
    setSelectedId(thread.id);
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
    setSending(true);
    try {
      await sendMessage(activeThread.id, replyText);
      if (isMountedRef.current) {
        setReplyText("");
      }
    } finally {
      if (isMountedRef.current) {
        setSending(false);
      }
    }
  }

  return (
    <DashboardShell title="Messages">
      <div className="grid grid-cols-1 gap-5 lg:min-h-[540px] lg:grid-cols-[300px_1fr]">
        {/* Left Thread List */}
        <div className="rounded-2xl border border-[#E6ECF5] bg-white p-3 shadow-[0_1px_3px_rgba(11,53,117,0.06)]">
          {threads.length === 0 ? (
            <p className="py-10 text-center text-sm text-[#6B7280]">
              No conversations yet.
            </p>
          ) : (
            <ul className="space-y-1.5">
              {threads.map((thread) => {
                const isSelected = activeThread?.id === thread.id;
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
                      <p className="flex items-center gap-1.5 text-sm font-bold text-[#0B0F19]">
                        <span>{thread.userName}</span>
                        {markingReadId === thread.id ? (
                          <Spinner size="xs" className="text-[#0B3575]" />
                        ) : thread.unread ? (
                          <span className="font-bold text-[#0B3575]">
                            (new)
                          </span>
                        ) : null}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-[#374151]">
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
              <div className="flex items-center gap-1.5 border-b border-[#EDF1F7] pb-3 text-sm">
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

              <form
                onSubmit={handleSend}
                className="flex flex-col gap-2.5 pt-2 sm:flex-row sm:items-center"
              >
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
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
              Select a conversation to view messages.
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
