"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { DashboardShell } from "@/components/DashboardShell";
import { LoadingLink, Spinner } from "@/components/LoadingButton";
import { SegmentedTabs } from "@/components/SegmentedTabs";
import { useAppContext } from "@/context/AppContext";
import { filterAndSortUsers } from "@/utils/dashboardUtils";

const VALID_ROLE_FILTERS = new Set(["All", "Donors", "Recipients"]);

/**
 * WEB05 (Users all), WEB06 (Users donors), WEB07 (Users recipients).
 */
function UsersContent() {
  const searchParams = useSearchParams();
  const rawRoleParam = searchParams.get("role");
  const initialRole = VALID_ROLE_FILTERS.has(rawRoleParam) ? rawRoleParam : "All";

  const { users, isLoadingData } = useAppContext();

  const [roleOverride, setRoleOverride] = useState({
    paramKey: rawRoleParam || "",
    value: null,
  });
  const roleFilter =
    roleOverride.paramKey === (rawRoleParam || "") && roleOverride.value
      ? roleOverride.value
      : initialRole;

  const [search, setSearch] = useState("");
  const [sortConfig, setSortConfig] = useState({ key: null, dir: "asc" });

  function handleRoleChange(nextRole) {
    setRoleOverride({ paramKey: rawRoleParam || "", value: nextRole });
  }

  function handleSort(key) {
    setSortConfig((prev) => {
      if (prev.key === key) {
        return { key, dir: prev.dir === "asc" ? "desc" : "asc" };
      }
      return { key, dir: "asc" };
    });
  }

  const displayedUsers = sortConfig.key
    ? filterAndSortUsers(users, {
        roleFilter,
        search,
        sortKey: sortConfig.key,
        sortDir: sortConfig.dir,
      })
    : users.filter((u) => {
        if (roleFilter === "Donors" && u.type !== "Donor") return false;
        if (roleFilter === "Recipients" && u.type !== "Recipient") return false;
        if (search.trim()) {
          const q = search.trim().toLowerCase();
          const nameMatch = u.name.toLowerCase().includes(q);
          const emailMatch = u.email ? u.email.toLowerCase().includes(q) : false;
          if (!nameMatch && !emailMatch) return false;
        }
        return true;
      });

  function getAriaSort(key) {
    if (sortConfig.key !== key) return "none";
    return sortConfig.dir === "asc" ? "ascending" : "descending";
  }

  function renderSortIndicator(key) {
    if (sortConfig.key !== key) {
      return (
        <span className="ml-1.5 text-[11px] text-[#94A3B8]" aria-hidden="true">
          ↕
        </span>
      );
    }
    return (
      <span className="ml-1.5 text-xs text-[#0B3575]" aria-hidden="true">
        {sortConfig.dir === "asc" ? "▲" : "▼"}
      </span>
    );
  }

  const hasActiveFilter = Boolean(search.trim() || roleFilter !== "All");

  return (
    <DashboardShell title="Users">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SegmentedTabs
          options={["All", "Donors", "Recipients"]}
          activeValue={roleFilter}
          onChange={handleRoleChange}
          loading={isLoadingData}
          ariaLabel="Filter users by role"
        />

        <div className="flex items-center gap-2">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email"
            aria-label="Search users by name or email"
            className="h-11 w-full rounded-lg border border-[#374151] bg-white px-3.5 text-sm text-[#0B0F19] outline-none transition-colors focus:border-[#0B3575] focus:ring-2 focus:ring-[#0B3575]/15 sm:w-[260px]"
          />
        </div>
      </div>

      {!isLoadingData ? (
        <p className="mt-3 text-xs font-medium text-[#4B5563]">
          Showing {displayedUsers.length} of {users.length} user
          {users.length === 1 ? "" : "s"}
        </p>
      ) : null}

      <div className="mt-3 overflow-hidden rounded-2xl border border-[#E6ECF5] bg-white shadow-[0_1px_3px_rgba(11,53,117,0.06)]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E6ECF5] text-[#0B0F19]">
                {[
                  { key: "name", label: "Name" },
                  { key: "type", label: "Type" },
                  { key: "weekSinceSurgery", label: "Since surgery" },
                  { key: "dietLoggedPct", label: "Diet logged" },
                  { key: "workoutsDone", label: "Workouts this week" },
                ].map((col) => (
                  <th
                    key={col.key}
                    aria-sort={getAriaSort(col.key)}
                    className="px-5 py-4 font-bold"
                  >
                    <button
                      type="button"
                      onClick={() => handleSort(col.key)}
                      className="inline-flex cursor-pointer items-center hover:text-[#0B3575]"
                    >
                      {col.label}
                      {renderSortIndicator(col.key)}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoadingData && users.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-10 text-center text-sm text-[#4B5563]"
                  >
                    <span className="inline-flex items-center justify-center gap-2">
                      <Spinner size="sm" className="text-[#0B3575]" />
                      <span>Loading users...</span>
                    </span>
                  </td>
                </tr>
              ) : displayedUsers.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-10 text-center text-sm text-[#6B7280]"
                  >
                    <p>
                      {hasActiveFilter
                        ? "No users match your current filters."
                        : "No users registered yet."}
                    </p>
                    {hasActiveFilter ? (
                      <button
                        type="button"
                        onClick={() => {
                          setSearch("");
                          handleRoleChange("All");
                        }}
                        className="mt-2.5 cursor-pointer text-xs font-semibold text-[#0B3575] hover:underline"
                      >
                        Clear filters
                      </button>
                    ) : null}
                  </td>
                </tr>
              ) : (
                displayedUsers.map((user) => (
                  <tr
                    key={user.id}
                    className="border-b border-[#EDF1F7] last:border-b-0 hover:bg-[#F8FAFD]"
                  >
                    <td className="px-5 py-4">
                      <LoadingLink
                        href={`/users/${user.id}`}
                        className="font-semibold text-[#0B3575] hover:underline"
                      >
                        {user.name}
                      </LoadingLink>
                    </td>
                    <td className="px-5 py-4 text-[#0B0F19]">{user.type}</td>
                    <td className="px-5 py-4 text-[#0B0F19]">
                      Week {user.weekSinceSurgery}
                    </td>
                    <td className="px-5 py-4 text-[#0B0F19]">
                      {user.dietLoggedPct}%
                    </td>
                    <td className="px-5 py-4 text-[#0B0F19]">
                      {user.workoutsDone} of {user.workoutsGoal}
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

export default function UsersPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F2F5FB] text-sm font-medium text-[#475569]">
          Loading users...
        </div>
      }
    >
      <UsersContent />
    </Suspense>
  );
}
