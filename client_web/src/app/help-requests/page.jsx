"use client";

import { useEffect, useRef, useState } from "react";
import { DashboardShell } from "@/components/DashboardShell";
import { LoadingButton, LoadingLink, Spinner } from "@/components/LoadingButton";
import { SegmentedTabs } from "@/components/SegmentedTabs";
import { useAppContext } from "@/context/AppContext";
import { extractApiErrorMessage } from "@/lib/api";

const PRIORITY_BADGE_CLASSES = {
  URGENT: "bg-red-50 text-red-700",
  HIGH: "bg-orange-50 text-orange-700",
  MEDIUM: "bg-blue-50 text-[#0B3575]",
  LOW: "bg-slate-100 text-slate-600",
};

/**
 * WEB16 — Help requests and notifications screen.
 */
export default function HelpRequestsPage() {
  const { helpRequests, isLoadingData, resolveHelpRequest, reopenHelpRequest } =
    useAppContext();
  const [statusTab, setStatusTab] = useState("Open");
  const [busyId, setBusyId] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  function showFeedback(type, text) {
    setFeedback({ type, text });
    window.setTimeout(() => {
      setFeedback((prev) => (prev?.text === text ? null : prev));
    }, 3500);
  }

  async function handleToggleStatus(req) {
    setBusyId(req.id);
    setFeedback(null);
    try {
      if (req.statusLower === "open") {
        await resolveHelpRequest(req.id);
        if (isMountedRef.current) {
          showFeedback("success", `Marked "${req.request}" as resolved.`);
        }
      } else {
        await reopenHelpRequest(req.id);
        if (isMountedRef.current) {
          showFeedback("success", `Reopened "${req.request}".`);
        }
      }
    } catch (err) {
      if (isMountedRef.current) {
        showFeedback(
          "error",
          extractApiErrorMessage(err, "Failed to update help request status."),
        );
      }
    } finally {
      if (isMountedRef.current) {
        setBusyId((prev) => (prev === req.id ? null : prev));
      }
    }
  }

  const filteredRequests = helpRequests.filter((req) =>
    statusTab === "Open"
      ? req.statusLower === "open"
      : req.statusLower === "resolved",
  );

  return (
    <DashboardShell title="Help requests and notifications">
      <SegmentedTabs
        options={["Open", "Resolved"]}
        activeValue={statusTab}
        onChange={setStatusTab}
        loading={isLoadingData}
        ariaLabel="Filter help requests by status"
      />

      {feedback ? (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={`mt-4 rounded-xl border px-4 py-2.5 text-sm font-medium ${
            feedback.type === "error"
              ? "border-red-200 bg-red-50 text-red-700"
              : "border-emerald-200 bg-emerald-50 text-emerald-800"
          }`}
        >
          {feedback.text}
        </div>
      ) : null}

      <div className="mt-5 overflow-hidden rounded-2xl border border-[#E6ECF5] bg-white shadow-[0_1px_3px_rgba(11,53,117,0.06)]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E6ECF5] text-[#0B0F19]">
                <th className="px-5 py-4 font-bold">User</th>
                <th className="px-5 py-4 font-bold">Request</th>
                <th className="px-5 py-4 font-bold">Received</th>
                <th className="px-5 py-4 font-bold">Action</th>
              </tr>
            </thead>
            <tbody>
              {isLoadingData && helpRequests.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-5 py-10 text-center text-sm text-[#4B5563]"
                  >
                    <span className="inline-flex items-center justify-center gap-2">
                      <Spinner size="sm" className="text-[#0B3575]" />
                      <span>Loading help requests...</span>
                    </span>
                  </td>
                </tr>
              ) : filteredRequests.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-5 py-10 text-center text-sm text-[#6B7280]"
                  >
                    No {statusTab.toLowerCase()} help requests.
                  </td>
                </tr>
              ) : (
                filteredRequests.map((req) => (
                  <tr
                    key={req.id}
                    className="border-b border-[#EDF1F7] last:border-b-0 hover:bg-[#F8FAFD]"
                  >
                    <td className="px-5 py-4 text-[#0B0F19]">
                      <LoadingLink
                        href={`/users/${req.userId}`}
                        className="hover:text-[#0B3575] hover:underline"
                      >
                        {req.userName}
                      </LoadingLink>
                    </td>
                    <td className="px-5 py-4 text-[#0B0F19]">
                      <div className="flex flex-wrap items-center gap-2">
                        <span>{req.request}</span>
                        {req.priority ? (
                          <span
                            className={`rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase ${
                              PRIORITY_BADGE_CLASSES[req.priority] ||
                              PRIORITY_BADGE_CLASSES.MEDIUM
                            }`}
                          >
                            {req.priority}
                          </span>
                        ) : null}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-[#374151]">{req.received}</td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-4">
                        <LoadingLink
                          href={`/messages?request=${req.id}&user=${req.userId}`}
                          className="font-medium text-[#1D4ED8] hover:underline"
                        >
                          Reply
                        </LoadingLink>
                        {req.statusLower === "open" ? (
                          <LoadingButton
                            type="button"
                            spinnerSize="xs"
                            loading={busyId === req.id}
                            disabled={Boolean(busyId && busyId !== req.id)}
                            loadingText="Resolving..."
                            onClick={() => handleToggleStatus(req)}
                            className="cursor-pointer text-xs font-semibold text-[#0B3575] hover:underline"
                          >
                            Mark resolved
                          </LoadingButton>
                        ) : (
                          <LoadingButton
                            type="button"
                            spinnerSize="xs"
                            loading={busyId === req.id}
                            disabled={Boolean(busyId && busyId !== req.id)}
                            loadingText="Reopening..."
                            onClick={() => handleToggleStatus(req)}
                            className="cursor-pointer text-xs font-semibold text-[#475569] hover:underline"
                          >
                            Reopen
                          </LoadingButton>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardShell>
  );
}
