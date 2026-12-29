"use client";

import { useEffect, useRef, useState } from "react";
import { DashboardShell } from "@/components/DashboardShell";
import { LoadingButton, LoadingLink } from "@/components/LoadingButton";
import { SegmentedTabs } from "@/components/SegmentedTabs";
import { useAppContext } from "@/context/AppContext";

/**
 * WEB16 — Help requests and notifications screen.
 */
export default function HelpRequestsPage() {
  const { helpRequests, resolveHelpRequest, reopenHelpRequest } =
    useAppContext();
  const [statusTab, setStatusTab] = useState("Open");
  const [busyId, setBusyId] = useState(null);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  async function handleToggleStatus(req) {
    setBusyId(req.id);
    try {
      if (req.statusLower === "open") {
        await resolveHelpRequest(req.id);
      } else {
        await reopenHelpRequest(req.id);
      }
    } catch {
      // Context handles error state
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
        ariaLabel="Filter help requests by status"
      />

      <div className="mt-5 overflow-hidden rounded-2xl border border-[#E6ECF5] bg-white shadow-[0_1px_3px_rgba(11,53,117,0.06)]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E6ECF5] text-[#0B0F19]">
                <th className="px-5 py-4 font-bold">User</th>
                <th className="px-5 py-4 font-bold">Request</th>
                <th className="px-5 py-4 font-bold">Received</th>
                <th className="px-5 py-4 font-bold">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredRequests.length === 0 ? (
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
                    <td className="px-5 py-4 text-[#0B0F19]">{req.request}</td>
                    <td className="px-5 py-4 text-[#374151]">{req.received}</td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-4">
                        <LoadingLink
                          href={`/messages?user=${req.userId}`}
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
