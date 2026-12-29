"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AuthSplitLayout } from "@/components/AuthSplitLayout";
import { LoadingButton, LoadingLink } from "@/components/LoadingButton";
import { Modal } from "@/components/Modal";
import { useAppContext } from "@/context/AppContext";
import { extractApiErrorMessage } from "@/lib/api";
import {
  forgotPasswordSchema,
  loginSchema,
} from "@/validators/auth.validator";

/**
 * WEB01 — Staff Log in screen wired to POST /api/auth/login.
 */
export default function LoginPage() {
  const router = useRouter();
  const { login } = useAppContext();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetError, setResetError] = useState("");
  const [resetSent, setResetSent] = useState(false);
  const [resetting, setResetting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setServerError("");

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      const flat = parsed.error.flatten().fieldErrors;
      setErrors({
        email: flat.email?.[0],
        password: flat.password?.[0],
      });
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      await login(parsed.data);
      router.push("/overview");
    } catch (err) {
      setServerError(extractApiErrorMessage(err, "Invalid email or password"));
    } finally {
      setSubmitting(false);
    }
  }

  function handleForgotSubmit(event) {
    event.preventDefault();
    const parsed = forgotPasswordSchema.safeParse({ email: resetEmail });
    if (!parsed.success) {
      setResetError(parsed.error.flatten().fieldErrors.email?.[0] || "Invalid email");
      return;
    }
    setResetError("");
    setResetting(true);
    window.setTimeout(() => {
      setResetting(false);
      setResetSent(true);
    }, 350);
  }

  return (
    <AuthSplitLayout>
      <h2 className="text-[30px] font-bold tracking-tight text-[#0B0F19]">
        Log in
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
            htmlFor="login-email"
            className="block text-sm font-medium text-[#0B0F19]"
          >
            Work email
          </label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
              if (serverError) setServerError("");
            }}
            placeholder="name@livfitcare.org"
            className="mt-1.5 h-11 w-full rounded-lg border border-[#94A3B8] bg-white px-3.5 text-sm text-[#0B0F19] outline-none transition-colors focus:border-[#0B3575] focus:ring-2 focus:ring-[#0B3575]/15"
          />
          {errors.email ? (
            <p className="mt-1 text-xs font-medium text-red-600">
              {errors.email}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="block text-sm font-medium text-[#0B0F19]"
          >
            Password
          </label>
          <div className="relative mt-1.5">
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (errors.password)
                  setErrors((p) => ({ ...p, password: undefined }));
                if (serverError) setServerError("");
              }}
              placeholder="Enter your password"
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

        <LoadingButton
          type="submit"
          loading={submitting}
          loadingText="Signing in..."
          className="mt-2 h-11 w-full cursor-pointer rounded-lg bg-[#05070F] text-sm font-semibold text-white transition-colors hover:bg-[#141926]"
        >
          Log in
        </LoadingButton>
      </form>

      <div className="mt-5 space-y-2.5 text-sm">
        <p>
          <LoadingLink
            href="/signup"
            className="font-medium text-[#1D4ED8] hover:underline"
          >
            New here? Sign up
          </LoadingLink>
        </p>
        <p>
          <button
            type="button"
            onClick={() => {
              setResetEmail(email);
              setResetError("");
              setResetSent(false);
              setForgotOpen(true);
            }}
            className="cursor-pointer font-medium text-[#0B0F19] hover:text-[#0B3575] hover:underline"
          >
            Forgot password?
          </button>
        </p>
      </div>

      <Modal
        open={forgotOpen}
        title="Reset password"
        subtitle={
          resetSent
            ? "Password reset email delivery is not configured on the backend yet. Please ask an Admin to assist with account access."
            : "Enter your work email to request a password reset."
        }
        onClose={() => setForgotOpen(false)}
        maxWidthClass="max-w-[440px]"
      >
        {resetSent ? (
          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={() => setForgotOpen(false)}
              className="cursor-pointer rounded-lg bg-[#0B3575] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#082A5E]"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleForgotSubmit} noValidate>
            <label
              htmlFor="reset-email"
              className="block text-sm font-medium text-[#0B0F19]"
            >
              Work email
            </label>
            <input
              id="reset-email"
              type="email"
              value={resetEmail}
              onChange={(e) => {
                setResetEmail(e.target.value);
                if (resetError) setResetError("");
              }}
              placeholder="name@livfitcare.org"
              className="mt-1.5 h-11 w-full rounded-lg border border-[#94A3B8] bg-white px-3.5 text-sm text-[#0B0F19] outline-none focus:border-[#0B3575] focus:ring-2 focus:ring-[#0B3575]/15"
            />
            {resetError ? (
              <p className="mt-1 text-xs font-medium text-red-600">
                {resetError}
              </p>
            ) : null}
            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setForgotOpen(false)}
                className="cursor-pointer rounded-lg px-4 py-2 text-sm font-semibold text-[#0B3575] hover:bg-[#F2F5FB]"
              >
                Cancel
              </button>
              <LoadingButton
                type="submit"
                loading={resetting}
                loadingText="Submitting..."
                className="cursor-pointer rounded-lg bg-[#0B3575] px-5 py-2 text-sm font-semibold text-white hover:bg-[#082A5E]"
              >
                Submit request
              </LoadingButton>
            </div>
          </form>
        )}
      </Modal>
    </AuthSplitLayout>
  );
}
