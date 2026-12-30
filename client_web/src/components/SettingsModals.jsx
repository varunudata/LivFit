"use client";

import { useEffect, useRef, useState } from "react";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { LoadingButton } from "@/components/LoadingButton";
import { Modal } from "@/components/Modal";
import {
  dailyTargetsSchema,
  inviteStaffSchema,
  profileSettingsSchema,
} from "@/validators/settings.validator";

const inputClass =
  "mt-1.5 h-11 w-full rounded-lg border border-[#94A3B8] bg-white px-3.5 text-sm text-[#0B0F19] outline-none transition-colors focus:border-[#0B3575] focus:ring-2 focus:ring-[#0B3575]/15";

export function MyProfileModal({
  open,
  profile,
  onSave,
  onLogout,
  onClose,
}) {
  const [form, setForm] = useState({
    fullName: profile.fullName,
    email: profile.email,
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [saving, setSaving] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    if (saving || loggingOut) return;
    const parsed = profileSettingsSchema.safeParse(form);
    if (!parsed.success) {
      const flat = parsed.error.flatten().fieldErrors;
      setErrors({
        fullName: flat.fullName?.[0],
        email: flat.email?.[0],
        currentPassword: flat.currentPassword?.[0],
        newPassword: flat.newPassword?.[0],
        confirmPassword: flat.confirmPassword?.[0],
      });
      return;
    }
    setErrors({});
    setSubmitError("");
    setSaving(true);
    try {
      await onSave(parsed.data);
    } catch (err) {
      if (isMountedRef.current) {
        setSubmitError(err?.message || "Failed to update profile.");
      }
    } finally {
      if (isMountedRef.current) {
        setSaving(false);
      }
    }
  }

  async function handleLogoutClick() {
    if (saving || loggingOut) return;
    setLoggingOut(true);
    try {
      await onLogout();
    } finally {
      if (isMountedRef.current) {
        setLoggingOut(false);
      }
    }
  }

  return (
    <Modal
      open={open}
      title="My profile"
      subtitle="Update your name, email, or password."
      onClose={onClose}
      preventClose={saving || loggingOut}
      maxWidthClass="max-w-[560px]"
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label
            htmlFor="profile-name"
            className="block text-sm font-medium text-[#0B0F19]"
          >
            Full name
          </label>
          <input
            id="profile-name"
            type="text"
            value={form.fullName}
            onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
            className={inputClass}
          />
          {errors.fullName ? (
            <p className="mt-1 text-xs font-medium text-red-600">
              {errors.fullName}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="profile-email"
            className="block text-sm font-medium text-[#0B0F19]"
          >
            Work email
          </label>
          <input
            id="profile-email"
            type="email"
            value={form.email}
            readOnly
            disabled
            className="mt-1.5 h-11 w-full cursor-not-allowed rounded-lg border border-[#CBD5E1] bg-[#F1F5F9] px-3.5 text-sm text-[#64748B] outline-none"
          />
          <p className="mt-1 text-xs text-[#64748B]">
            Email changes require an administrator.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label
              htmlFor="profile-curr-pw"
              className="block text-sm font-medium text-[#0B0F19]"
            >
              Current password (required only if changing password)
            </label>
            <input
              id="profile-curr-pw"
              type="password"
              value={form.currentPassword}
              onChange={(e) => {
                setForm((p) => ({ ...p, currentPassword: e.target.value }));
                if (errors.currentPassword) {
                  setErrors((p) => ({ ...p, currentPassword: undefined }));
                }
              }}
              className={inputClass}
            />
            {errors.currentPassword ? (
              <p className="mt-1 text-xs font-medium text-red-600">
                {errors.currentPassword}
              </p>
            ) : null}
          </div>
          <div>
            <label
              htmlFor="profile-new-pw"
              className="block text-sm font-medium text-[#0B0F19]"
            >
              New password (optional)
            </label>
            <input
              id="profile-new-pw"
              type="password"
              value={form.newPassword}
              onChange={(e) =>
                setForm((p) => ({ ...p, newPassword: e.target.value }))
              }
              className={inputClass}
            />
            {errors.newPassword ? (
              <p className="mt-1 text-xs font-medium text-red-600">
                {errors.newPassword}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="profile-confirm-pw"
              className="block text-sm font-medium text-[#0B0F19]"
            >
              Confirm password
            </label>
            <input
              id="profile-confirm-pw"
              type="password"
              value={form.confirmPassword}
              onChange={(e) =>
                setForm((p) => ({ ...p, confirmPassword: e.target.value }))
              }
              className={inputClass}
            />
            {errors.confirmPassword ? (
              <p className="mt-1 text-xs font-medium text-red-600">
                {errors.confirmPassword}
              </p>
            ) : null}
          </div>
        </div>

        {submitError ? (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-700"
          >
            {submitError}
          </div>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-4">
          <LoadingButton
            type="button"
            spinnerSize="xs"
            loading={loggingOut}
            disabled={saving}
            loadingText="Logging out..."
            onClick={handleLogoutClick}
            className="cursor-pointer rounded-lg px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
          >
            Log out
          </LoadingButton>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={saving || loggingOut}
              className="cursor-pointer rounded-lg px-4 py-2.5 text-sm font-semibold text-[#0B3575] hover:bg-[#F2F5FB] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>
            <LoadingButton
              type="submit"
              loading={saving}
              disabled={loggingOut}
              loadingText="Saving..."
              className="cursor-pointer rounded-lg bg-[#0B3575] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#082A5E]"
            >
              Save profile
            </LoadingButton>
          </div>
        </div>
      </form>
    </Modal>
  );
}

export function StaffRolesModal({
  open,
  members,
  isAdmin = true,
  currentUserEmail = "",
  onInvite,
  onRemove,
  onClose,
}) {
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    role: "Doctor",
  });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [pendingRemove, setPendingRemove] = useState(null);
  const [inviting, setInviting] = useState(false);
  const [removing, setRemoving] = useState(false);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  async function handleInvite(e) {
    e.preventDefault();
    if (inviting) return;
    const parsed = inviteStaffSchema.safeParse(form);
    if (!parsed.success) {
      const flat = parsed.error.flatten().fieldErrors;
      setErrors({
        fullName: flat.fullName?.[0],
        email: flat.email?.[0],
      });
      return;
    }
    setErrors({});
    setSubmitError("");
    setInviting(true);
    try {
      await onInvite(parsed.data);
      if (isMountedRef.current) {
        setForm({ fullName: "", email: "", role: "Doctor" });
      }
    } catch (err) {
      if (isMountedRef.current) {
        setSubmitError(err?.message || "Failed to create staff account.");
      }
    } finally {
      if (isMountedRef.current) {
        setInviting(false);
      }
    }
  }

  async function handleConfirmRemove() {
    if (!pendingRemove || removing) return;
    setSubmitError("");
    setRemoving(true);
    try {
      await onRemove(pendingRemove.id);
      if (isMountedRef.current) {
        setPendingRemove(null);
      }
    } catch (err) {
      if (isMountedRef.current) {
        setPendingRemove(null);
        setSubmitError(err?.message || "Failed to remove staff account.");
      }
    } finally {
      if (isMountedRef.current) {
        setRemoving(false);
      }
    }
  }

  return (
    <>
      <Modal
        open={open}
        title="Staff and roles"
        subtitle="Invite doctors, nutritionists, and admins."
        onClose={onClose}
        maxWidthClass="max-w-[700px]"
      >
        {!isAdmin ? (
          <div className="rounded-xl border border-[#E6ECF5] bg-[#F8FAFD] px-5 py-8 text-center">
            <p className="text-sm font-semibold text-[#0B0F19]">
              Admin access required
            </p>
            <p className="mt-1.5 text-xs text-[#64748B]">
              Only Admins can view or manage staff accounts and roles.
            </p>
          </div>
        ) : (
        <>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[480px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E6ECF5] text-[#0B0F19]">
                <th className="py-2.5 pr-4 font-bold">Name</th>
                <th className="py-2.5 pr-4 font-bold">Role</th>
                <th className="py-2.5 pr-4 font-bold">Status</th>
                <th className="py-2.5 text-right font-bold">Action</th>
              </tr>
            </thead>
            <tbody>
              {members.map((m) => (
                <tr
                  key={m.id}
                  className="border-b border-[#EDF1F7] last:border-b-0"
                >
                  <td className="py-2.5 pr-4">
                    <div className="font-medium text-[#0B0F19]">
                      {m.fullName}
                    </div>
                    <div className="text-xs text-[#6B7280]">{m.email}</div>
                  </td>
                  <td className="py-2.5 pr-4 text-[#374151]">{m.role}</td>
                  <td className="py-2.5 pr-4">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        m.status === "Active"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {m.status}
                    </span>
                  </td>
                  <td className="py-2.5 text-right">
                    {m.email === currentUserEmail ? (
                      <span className="text-xs text-[#6B7280]">Current user</span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setPendingRemove(m)}
                        className="cursor-pointer text-xs font-semibold text-red-600 hover:underline"
                      >
                        Remove
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <form
          onSubmit={handleInvite}
          className="mt-6 rounded-xl border border-[#E6ECF5] bg-[#F8FAFD] p-4"
          noValidate
        >
          <p className="text-sm font-bold text-[#0B0F19]">Invite staff member</p>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <input
                type="text"
                aria-label="Staff full name"
                placeholder="Full name"
                value={form.fullName}
                onChange={(e) =>
                  setForm((p) => ({ ...p, fullName: e.target.value }))
                }
                className="h-10 w-full rounded-lg border border-[#94A3B8] bg-white px-3 text-sm text-[#0B0F19] outline-none focus:border-[#0B3575]"
              />
              {errors.fullName ? (
                <p className="mt-1 text-xs text-red-600">{errors.fullName}</p>
              ) : null}
            </div>
            <div>
              <input
                type="email"
                aria-label="Staff work email"
                placeholder="work@livfitcare.org"
                value={form.email}
                onChange={(e) =>
                  setForm((p) => ({ ...p, email: e.target.value }))
                }
                className="h-10 w-full rounded-lg border border-[#94A3B8] bg-white px-3 text-sm text-[#0B0F19] outline-none focus:border-[#0B3575]"
              />
              {errors.email ? (
                <p className="mt-1 text-xs text-red-600">{errors.email}</p>
              ) : null}
            </div>
            <div className="flex gap-2">
              <select
                aria-label="Staff role"
                value={form.role}
                onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
                className="h-10 flex-1 rounded-lg border border-[#94A3B8] bg-white px-2.5 text-sm text-[#0B0F19] outline-none focus:border-[#0B3575]"
              >
                <option value="Doctor">Doctor</option>
                <option value="Nutritionist">Nutritionist</option>
                <option value="Admin">Admin</option>
              </select>
              <LoadingButton
                type="submit"
                spinnerSize="xs"
                loading={inviting}
                loadingText="Inviting..."
                className="cursor-pointer rounded-lg bg-[#0B3575] px-4 text-sm font-semibold text-white hover:bg-[#082A5E]"
              >
                Invite
              </LoadingButton>
            </div>
          </div>
          {submitError ? (
            <div
              role="alert"
              className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-medium text-red-700"
            >
              {submitError}
            </div>
          ) : null}
        </form>
        </>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(pendingRemove)}
        title="Remove staff member"
        message={`Remove ${pendingRemove?.fullName} (${pendingRemove?.role}) from LIVfit Care?`}
        confirmLabel="Remove"
        loading={removing}
        loadingLabel="Removing..."
        onCancel={() => setPendingRemove(null)}
        onConfirm={handleConfirmRemove}
      />
    </>
  );
}

export function DailyTargetsModal({ open, targets, onSave, onClose }) {
  const [form, setForm] = useState({
    calories: String(targets.calories),
    protein: String(targets.protein),
    carbs: String(targets.carbs),
    fat: String(targets.fat),
    salt: String(targets.salt),
    fluid: String(targets.fluid),
  });
  const [errors, setErrors] = useState({});
  const [targetsError, setTargetsError] = useState("");
  const [saving, setSaving] = useState(false);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    if (saving) return;
    const parsed = dailyTargetsSchema.safeParse(form);
    if (!parsed.success) {
      const flat = parsed.error.flatten().fieldErrors;
      setErrors({
        calories: flat.calories?.[0],
        protein: flat.protein?.[0],
        carbs: flat.carbs?.[0],
        fat: flat.fat?.[0],
        salt: flat.salt?.[0],
        fluid: flat.fluid?.[0],
      });
      return;
    }
    setErrors({});
    setTargetsError("");
    setSaving(true);
    try {
      await onSave(parsed.data);
    } catch (err) {
      if (isMountedRef.current) {
        setTargetsError(err?.message || "Failed to save targets.");
      }
    } finally {
      if (isMountedRef.current) {
        setSaving(false);
      }
    }
  }

  return (
    <Modal
      open={open}
      title="Daily targets"
      subtitle="Default daily nutrition limits used across LIVfit Care."
      onClose={onClose}
      preventClose={saving}
      maxWidthClass="max-w-[640px]"
    >
      <form onSubmit={handleSubmit} noValidate>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            { key: "calories", label: "Calories (kcal)" },
            { key: "protein", label: "Protein (g)" },
            { key: "carbs", label: "Carbs (g)" },
            { key: "fat", label: "Fat (g)" },
            { key: "salt", label: "Salt (g)" },
            { key: "fluid", label: "Fluid (ml)" },
          ].map((field) => (
            <div key={field.key}>
              <label
                htmlFor={`target-${field.key}`}
                className="block text-sm font-medium text-[#0B0F19]"
              >
                {field.label}
              </label>
              <input
                id={`target-${field.key}`}
                type="number"
                step="0.1"
                value={form[field.key]}
                onChange={(e) =>
                  setForm((p) => ({ ...p, [field.key]: e.target.value }))
                }
                className={inputClass}
              />
              {errors[field.key] ? (
                <p className="mt-1 text-xs text-red-600">
                  {errors[field.key]}
                </p>
              ) : null}
            </div>
          ))}
        </div>

        {targetsError ? (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-700"
          >
            {targetsError}
          </div>
        ) : null}

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="cursor-pointer rounded-lg px-4 py-2.5 text-sm font-semibold text-[#0B3575] hover:bg-[#F2F5FB] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel
          </button>
          <LoadingButton
            type="submit"
            loading={saving}
            loadingText="Saving..."
            className="cursor-pointer rounded-lg bg-[#0B3575] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#082A5E]"
          >
            Save targets
          </LoadingButton>
        </div>
      </form>
    </Modal>
  );
}

export function NotificationPrefsModal({ open, prefs, onSave, onClose }) {
  const [draft, setDraft] = useState(prefs);
  const [prefsError, setPrefsError] = useState("");
  const [saving, setSaving] = useState(false);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  async function handleSavePrefs() {
    if (saving) return;
    setPrefsError("");
    setSaving(true);
    try {
      await onSave(draft);
    } catch (err) {
      if (isMountedRef.current) {
        setPrefsError(err?.message || "Failed to save preferences.");
      }
    } finally {
      if (isMountedRef.current) {
        setSaving(false);
      }
    }
  }

  const items = [
    {
      key: "emailNewHelpRequest",
      label: "Email alerts for new help requests",
      hint: "Send an email to assigned doctors when a patient asks for help.",
    },
    {
      key: "emailNewMessage",
      label: "Email alerts for unread messages",
      hint: "Notify staff of unanswered patient messages.",
    },
    {
      key: "inAppLowWorkoutAlert",
      label: "In-app missed workout indicator",
      hint: "Highlight users with zero workouts logged during the week.",
    },
    {
      key: "inAppDietMissedAlert",
      label: "In-app low diet logging indicator",
      hint: "Flag users who fall below 50% meal logging.",
    },
  ];

  return (
    <Modal
      open={open}
      title="Notifications"
      subtitle="Control email and in-app alerts."
      onClose={onClose}
      preventClose={saving}
      maxWidthClass="max-w-[560px]"
    >
      <div className="space-y-3">
        {items.map((item) => (
          <label
            key={item.key}
            className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-[#E6ECF5] p-4 hover:bg-[#F8FAFD]"
          >
            <div>
              <p className="text-sm font-semibold text-[#0B0F19]">
                {item.label}
              </p>
              <p className="mt-0.5 text-xs text-[#6B7280]">{item.hint}</p>
            </div>
            <input
              type="checkbox"
              checked={Boolean(draft[item.key])}
              onChange={(e) =>
                setDraft((p) => ({ ...p, [item.key]: e.target.checked }))
              }
              className="mt-1 h-4 w-4 shrink-0 accent-[#0B3575]"
            />
          </label>
        ))}
      </div>

      {prefsError ? (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-700"
        >
          {prefsError}
        </div>
      ) : null}

      <div className="mt-6 flex items-center justify-end gap-3">
        <button
          type="button"
          onClick={onClose}
          disabled={saving}
          className="cursor-pointer rounded-lg px-4 py-2.5 text-sm font-semibold text-[#0B3575] hover:bg-[#F2F5FB] disabled:cursor-not-allowed disabled:opacity-50"
        >
          Cancel
        </button>
        <LoadingButton
          type="button"
          loading={saving}
          loadingText="Saving..."
          onClick={handleSavePrefs}
          className="cursor-pointer rounded-lg bg-[#0B3575] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#082A5E]"
        >
          Save preferences
        </LoadingButton>
      </div>
    </Modal>
  );
}

export function ActivityLogModal({ open, entries, onClose }) {
  return (
    <Modal
      open={open}
      title="Activity log"
      subtitle="Recent staff and admin actions recorded on the server."
      onClose={onClose}
      maxWidthClass="max-w-[680px]"
    >
      {entries.length === 0 ? (
        <p className="py-8 text-center text-sm text-[#6B7280]">
          No activity recorded yet.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[440px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E6ECF5] text-[#0B0F19]">
                <th className="py-2.5 pr-4 font-bold">Actor</th>
                <th className="py-2.5 pr-4 font-bold">Action</th>
                <th className="py-2.5 text-right font-bold">When</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((entry) => (
                <tr
                  key={entry.id}
                  className="border-b border-[#EDF1F7] last:border-b-0"
                >
                  <td className="py-2.5 pr-4 font-medium text-[#0B0F19]">
                    {entry.actor}
                  </td>
                  <td className="py-2.5 pr-4 text-[#374151]">{entry.action}</td>
                  <td className="py-2.5 text-right text-xs text-[#6B7280]">
                    {entry.when}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Modal>
  );
}
