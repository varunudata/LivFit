"use client";

import { useState } from "react";
import { DashboardShell } from "@/components/DashboardShell";
import { LoadingLink } from "@/components/LoadingButton";
import { SegmentedTabs } from "@/components/SegmentedTabs";
import { useAppContext } from "@/context/AppContext";
import { filterAndSortUsers } from "@/utils/dashboardUtils";

/**
 * WEB05 (Users all), WEB06 (Users donors), WEB07 (Users recipients).
 */
export default function UsersPage() {
  const { users, isLoadingData } = useAppContext();

  const [roleFilter, setRoleFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [sortConfig, setSortConfig] = useState({ key: null, dir: "asc" });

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
        if (search.trim() && !u.name.toLowerCase().includes(search.trim().toLowerCase())) {
          return false;
        }
        return true;
      });

  function renderSortIndicator(key) {
    if (sortConfig.key !== key) return null;
    return (
      <span className="ml-1 text-xs text-[#0B3575]">
        {sortConfig.dir === "asc" ? "▲" : "▼"}
      </span>
    );
  }

  return (
    <DashboardShell title="Users">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SegmentedTabs
          options={["All", "Donors", "Recipients"]}
          activeValue={roleFilter}
          onChange={setRoleFilter}
          loading={isLoadingData}
          ariaLabel="Filter users by role"
        />

        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name"
          aria-label="Search users by name"
          className="h-11 w-full rounded-lg border border-[#374151] bg-white px-3.5 text-sm text-[#0B0F19] outline-none transition-colors focus:border-[#0B3575] focus:ring-2 focus:ring-[#0B3575]/15 sm:w-[260px]"
        />
      </div>

      <div className="mt-5 overflow-hidden rounded-2xl border border-[#E6ECF5] bg-white shadow-[0_1px_3px_rgba(11,53,117,0.06)]">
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
                  <th key={col.key} className="px-5 py-4 font-bold">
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
              {displayedUsers.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-10 text-center text-sm text-[#6B7280]"
                  >
                    No users match your search.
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
