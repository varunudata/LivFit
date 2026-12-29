"use client";

import { DashboardShell } from "@/components/DashboardShell";
import { LoadingButton, LoadingLink, Spinner } from "@/components/LoadingButton";
import { useAppContext } from "@/context/AppContext";

/**
 * WEB04 — Overview dashboard wired to GET /api/overview.
 */
export default function OverviewPage() {
  const { overview, isLoadingData, dataError, refreshAll } = useAppContext();

  const kpis = [
    { label: "Users", value: overview.totalUsers },
    { label: "Donors", value: overview.donors },
    { label: "Recipients", value: overview.recipients },
    { label: "Open help requests", value: overview.openHelpRequests },
  ];

  const attentionRows = overview.needsAttention || [];

  return (
    <DashboardShell title="Overview">
      {dataError ? (
        <div
          role="alert"
          className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
        >
          <span>{dataError}</span>
          <LoadingButton
            type="button"
            loading={isLoadingData}
            loadingText="Retrying..."
            spinnerSize="xs"
            onClick={refreshAll}
            className="cursor-pointer rounded-lg bg-white px-3 py-1 text-xs font-semibold text-red-700 hover:bg-red-100"
          >
            Retry
          </LoadingButton>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-2xl border border-[#E6ECF5] bg-white px-5 py-4 shadow-[0_1px_3px_rgba(11,53,117,0.06)]"
          >
            <p className="text-xs font-medium text-[#4B5563]">{kpi.label}</p>
            <p className="mt-1.5 text-[28px] font-bold leading-none text-[#0B0F19]">
              {isLoadingData ? "…" : kpi.value}
            </p>
          </div>
        ))}
      </div>

      <section className="mt-7">
        <h2 className="mb-3.5 text-sm font-bold text-[#0B0F19]">
          Needs attention
        </h2>

        <div className="overflow-hidden rounded-2xl border border-[#E6ECF5] bg-white shadow-[0_1px_3px_rgba(11,53,117,0.06)]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[480px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#E6ECF5] text-[#0B0F19]">
                  <th className="px-5 py-4 font-bold">User</th>
                  <th className="px-5 py-4 font-bold">Reason</th>
                  <th className="px-5 py-4 font-bold">Action</th>
                </tr>
              </thead>
              <tbody>
                {isLoadingData ? (
                  <tr>
                    <td
                      colSpan={3}
                      className="px-5 py-8 text-center text-sm text-[#6B7280]"
                    >
                      <span className="inline-flex items-center justify-center gap-2">
                        <Spinner size="sm" className="text-[#0B3575]" />
                        <span>Loading overview...</span>
                      </span>
                    </td>
                  </tr>
                ) : attentionRows.length === 0 ? (
                  <tr>
                    <td
                      colSpan={3}
                      className="px-5 py-8 text-center text-sm text-[#6B7280]"
                    >
                      No users currently need immediate attention.
                    </td>
                  </tr>
                ) : (
                  attentionRows.map((row) => (
                    <tr
                      key={row.id}
                      className="border-b border-[#EDF1F7] last:border-b-0 hover:bg-[#F8FAFD]"
                    >
                      <td className="px-5 py-4 text-[#0B0F19]">
                        {row.userName}
                      </td>
                      <td className="px-5 py-4 text-[#374151]">{row.reason}</td>
                      <td className="px-5 py-4">
                        <LoadingLink
                          href={row.href}
                          className="font-medium text-[#1D4ED8] hover:underline"
                        >
                          {row.actionLabel}
                        </LoadingLink>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </DashboardShell>
  );
}
