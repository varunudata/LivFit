"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { DashboardShell } from "@/components/DashboardShell";
import { LoadingButton } from "@/components/LoadingButton";
import {
  ActivityLogModal,
  DailyTargetsModal,
  MyProfileModal,
  NotificationPrefsModal,
  StaffRolesModal,
} from "@/components/SettingsModals";
import { useAppContext } from "@/context/AppContext";
import { extractApiErrorMessage } from "@/lib/api";

/**
 * WEB19 — Admin settings screen.
 */
export default function SettingsPage() {
  const router = useRouter();
  const {
    staffProfile,
    staffMembers,
    dailyTargets,
    notificationPrefs,
    activityLog,
    updateStaffProfile,
    inviteStaffMember,
    removeStaffMember,
    updateDailyTargets,
    updateNotificationPrefs,
    logout,
  } = useAppContext();

  const [activeModal, setActiveModal] = useState(null);
  const [modalNonce, setModalNonce] = useState(0);
  const [toast, setToast] = useState(null);

  function openModal(key) {
    setModalNonce((n) => n + 1);
    setActiveModal(key);
  }

  function showToast(type, text) {
    setToast({ type, text });
    window.setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 3500);
  }

  const rows = [
    {
      key: "profile",
      setting: "My profile",
      controls: "Name, password",
      action: "Edit",
    },
    {
      key: "staff",
      setting: "Staff and roles",
      controls: "Invite doctors, nutritionists, admins",
      action: "Manage",
    },
    {
      key: "targets",
      setting: "Daily targets",
      controls: "Default and per-user nutrition limits",
      action: "Edit",
    },
    {
      key: "notifications",
      setting: "Notifications",
      controls: "Email and in-app alerts",
      action: "Edit",
    },
    {
      key: "activity",
      setting: "Activity log",
      controls: "Who viewed or changed records",
      action: "View",
    },
  ];

  return (
    <DashboardShell title="Admin settings">
      {toast ? (
        <div
          role={toast.type === "error" ? "alert" : "status"}
          className={`mb-4 rounded-xl border px-4 py-2.5 text-sm font-medium ${
            toast.type === "error"
              ? "border-red-200 bg-red-50 text-red-700"
              : "border-emerald-200 bg-emerald-50 text-emerald-800"
          }`}
        >
          {toast.text}
        </div>
      ) : null}

      <div className="overflow-hidden rounded-2xl border border-[#E6ECF5] bg-white shadow-[0_1px_3px_rgba(11,53,117,0.06)]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[540px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E6ECF5] text-[#0B0F19]">
                <th className="px-5 py-4 font-bold">Setting</th>
                <th className="px-5 py-4 font-bold">What it controls</th>
                <th className="px-5 py-4 font-bold">Action</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr
                  key={row.key}
                  className="border-b border-[#EDF1F7] last:border-b-0 hover:bg-[#F8FAFD]"
                >
                  <td className="px-5 py-4 text-[#0B0F19]">{row.setting}</td>
                  <td className="px-5 py-4 text-[#374151]">{row.controls}</td>
                  <td className="px-5 py-4">
                    <LoadingButton
                      type="button"
                      spinnerSize="xs"
                      onClick={() => openModal(row.key)}
                      className="cursor-pointer font-medium text-[#0B0F19] hover:text-[#0B3575] hover:underline"
                    >
                      {row.action}
                    </LoadingButton>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {activeModal === "profile" ? (
        <MyProfileModal
          key={`profile-${modalNonce}`}
          open
          profile={staffProfile}
          onClose={() => setActiveModal(null)}
          onSave={async (data) => {
            try {
              await updateStaffProfile(data);
              setActiveModal(null);
              showToast("success", "Profile updated.");
            } catch (err) {
              const msg = extractApiErrorMessage(err, "Failed to update profile.");
              showToast("error", msg);
              throw new Error(msg);
            }
          }}
          onLogout={async () => {
            await logout();
            router.replace("/login");
          }}
        />
      ) : null}

      {activeModal === "staff" ? (
        <StaffRolesModal
          key={`staff-${modalNonce}`}
          open
          members={staffMembers}
          isAdmin={staffProfile.rawRole === "ADMIN"}
          currentUserEmail={staffProfile.email}
          onClose={() => setActiveModal(null)}
          onInvite={async (data) => {
            try {
              await inviteStaffMember(data);
              showToast("success", `Staff account created for ${data.fullName}.`);
            } catch (err) {
              const msg = extractApiErrorMessage(err, "Failed to create staff account.");
              showToast("error", msg);
              throw new Error(msg);
            }
          }}
          onRemove={async (memberId) => {
            try {
              await removeStaffMember(memberId);
              showToast("success", "Staff account deactivated.");
            } catch (err) {
              const msg = extractApiErrorMessage(err, "Failed to remove staff account.");
              showToast("error", msg);
              throw new Error(msg);
            }
          }}
        />
      ) : null}

      {activeModal === "targets" ? (
        <DailyTargetsModal
          key={`targets-${modalNonce}`}
          open
          targets={dailyTargets}
          onClose={() => setActiveModal(null)}
          onSave={async (data) => {
            try {
              await updateDailyTargets(data);
              setActiveModal(null);
              showToast("success", "Default daily targets saved.");
            } catch (err) {
              const msg = extractApiErrorMessage(err, "Failed to save targets.");
              showToast("error", msg);
              throw new Error(msg);
            }
          }}
        />
      ) : null}

      {activeModal === "notifications" ? (
        <NotificationPrefsModal
          key={`notif-${modalNonce}`}
          open
          prefs={notificationPrefs}
          onClose={() => setActiveModal(null)}
          onSave={async (data) => {
            try {
              await updateNotificationPrefs(data);
              setActiveModal(null);
              showToast("success", "Notification preferences updated.");
            } catch (err) {
              const msg = extractApiErrorMessage(err, "Failed to save preferences.");
              showToast("error", msg);
              throw new Error(msg);
            }
          }}
        />
      ) : null}

      {activeModal === "activity" ? (
        <ActivityLogModal
          key={`activity-${modalNonce}`}
          open
          entries={activityLog}
          onClose={() => setActiveModal(null)}
        />
      ) : null}
    </DashboardShell>
  );
}
