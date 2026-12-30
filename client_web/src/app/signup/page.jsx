"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AuthSplitLayout } from "@/components/AuthSplitLayout";
import { LoadingButton, LoadingLink } from "@/components/LoadingButton";
import { useAppContext } from "@/context/AppContext";
import { extractApiErrorMessage } from "@/lib/api";
import { signUpSchema } from "@/validators/auth.validator";

/**
 * WEB02 — Create staff account wired to POST /api/auth/register-staff.
 */
export default function SignUpPage() {
  const router = useRouter();
  const { registerStaff } = useAppContext();

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    inviteCode: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  function updateField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
    if (serverError) setServerError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setServerError("");

    const parsed = signUpSchema.safeParse(form);
    if (!parsed.success) {
      const flat = parsed.error.flatten().fieldErrors;
      setErrors({
        fullName: flat.fullName?.[0],
        email: flat.email?.[0],
        inviteCode: flat.inviteCode?.[0],
        password: flat.password?.[0],
        confirmPassword: flat.confirmPassword?.[0],
      });
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      await registerStaff({
        fullName: parsed.data.fullName,
        email: parsed.data.email,
        inviteCode: parsed.data.inviteCode,
        password: parsed.data.password,
      });
      router.push("/overview");
    } catch (err) {
      setServerError(extractApiErrorMessage(err, "Could not create staff account"));
    } finally {
      setSubmitting(false);
    }
  }

  const inputClass =
    "mt-1.5 h-11 w-full rounded-lg border border-[#94A3B8] bg-white px-3.5 text-sm text-[#0B0F19] outline-none transition-colors focus:border-[#0B3575] focus:ring-2 focus:ring-[#0B3575]/15";

  return (
    <AuthSplitLayout>
      <h2 className="text-[28px] font-bold tracking-tight text-[#0B0F19]">
        Create staff account
      </h2>

      {serverError ? (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
        >
          {serverError}
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
        <div>
          <label
            htmlFor="signup-name"
            className="block text-sm font-medium text-[#0B0F19]"
          >
            Full name
          </label>
          <input
            id="signup-name"
            type="text"
            autoComplete="name"
            value={form.fullName}
            onChange={(e) => updateField("fullName", e.target.value)}
            placeholder="Dr. Priya Nair"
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
            htmlFor="signup-email"
            className="block text-sm font-medium text-[#0B0F19]"
          >
            Work email
          </label>
          <input
            id="signup-email"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={(e) => updateField("email", e.target.value)}
            placeholder="name@livfitcare.org"
            className={inputClass}
          />
          {errors.email ? (
            <p className="mt-1 text-xs font-medium text-red-600">
              {errors.email}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="signup-invite"
            className="block text-sm font-medium text-[#0B0F19]"
          >
            Invite code from your admin
          </label>
          <input
            id="signup-invite"
            type="text"
            value={form.inviteCode}
            onChange={(e) => updateField("inviteCode", e.target.value)}
            placeholder="e.g. CARE2026"
            className={inputClass}
          />
          {errors.inviteCode ? (
            <p className="mt-1 text-xs font-medium text-red-600">
              {errors.inviteCode}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="signup-password"
            className="block text-sm font-medium text-[#0B0F19]"
          >
            Password
          </label>
          <div className="relative mt-1.5">
            <input
              id="signup-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              value={form.password}
              onChange={(e) => updateField("password", e.target.value)}
              placeholder="At least 8 chars with letter and number"
              className="h-11 w-full rounded-lg border border-[#94A3B8] bg-white px-3.5 pr-16 text-sm text-[#0B0F19] outline-none transition-colors focus:border-[#0B3575] focus:ring-2 focus:ring-[#0B3575]/15"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute inset-y-0 right-0 cursor-pointer px-3.5 text-xs font-semibold text-[#475569] hover:text-[#0B3575]"
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
          {errors.password ? (
            <p className="mt-1 text-xs font-medium text-red-600">
              {errors.password}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="signup-confirm"
            className="block text-sm font-medium text-[#0B0F19]"
          >
            Confirm password
          </label>
          <div className="relative mt-1.5">
            <input
              id="signup-confirm"
              type={showConfirmPassword ? "text" : "password"}
              autoComplete="new-password"
              value={form.confirmPassword}
              onChange={(e) => updateField("confirmPassword", e.target.value)}
              placeholder="Re-enter password"
              className="h-11 w-full rounded-lg border border-[#94A3B8] bg-white px-3.5 pr-16 text-sm text-[#0B0F19] outline-none transition-colors focus:border-[#0B3575] focus:ring-2 focus:ring-[#0B3575]/15"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword((prev) => !prev)}
              aria-label={
                showConfirmPassword ? "Hide confirm password" : "Show confirm password"
              }
              className="absolute inset-y-0 right-0 cursor-pointer px-3.5 text-xs font-semibold text-[#475569] hover:text-[#0B3575]"
            >
              {showConfirmPassword ? "Hide" : "Show"}
            </button>
          </div>
          {errors.confirmPassword ? (
            <p className="mt-1 text-xs font-medium text-red-600">
              {errors.confirmPassword}
            </p>
          ) : null}
        </div>

        <LoadingButton
          type="submit"
          loading={submitting}
          loadingText="Creating account..."
          className="mt-2 h-11 w-full cursor-pointer rounded-lg bg-[#05070F] text-sm font-semibold text-white transition-colors hover:bg-[#141926]"
        >
          Sign up
        </LoadingButton>
      </form>

      <p className="mt-5 text-sm">
        <LoadingLink
          href="/login"
          className="font-medium text-[#1D4ED8] hover:underline"
        >
          Have an account? Log in
        </LoadingLink>
      </p>
    </AuthSplitLayout>
  );
}
