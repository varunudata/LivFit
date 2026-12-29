"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AuthSplitLayout } from "@/components/AuthSplitLayout";
import { useAppContext } from "@/context/AppContext";
import { verifyCodeSchema } from "@/validators/auth.validator";

/**
 * WEB03 — Verify email screen.
 */
export default function VerifyEmailPage() {
  const router = useRouter();
  const { pendingSignup, completeVerification } = useAppContext();

  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const [resentMessage, setResentMessage] = useState("");

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = setInterval(() => {
      setCooldown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  function handleSubmit(event) {
    event.preventDefault();
    const parsed = verifyCodeSchema.safeParse({ code });
    if (!parsed.success) {
      setError(
        parsed.error.flatten().fieldErrors.code?.[0] || "Invalid 6-digit code",
      );
      return;
    }

    setError("");
    completeVerification();
    router.push("/overview");
  }

  function handleResend() {
    if (cooldown > 0) return;
    setCooldown(30);
    setError("");
    setResentMessage(
      pendingSignup?.email
        ? `A new simulated code was prepared for ${pendingSignup.email}.`
        : "A new simulated verification code was prepared.",
    );
  }

  return (
    <AuthSplitLayout>
      <h2 className="text-[28px] font-bold tracking-tight text-[#0B0F19]">
        Verify your email
      </h2>

      {pendingSignup?.email ? (
        <p className="mt-2 text-sm text-[#4B5563]">
          Enter any 6-digit code sent to {pendingSignup.email}.
        </p>
      ) : null}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
        <div>
          <label
            htmlFor="verify-code"
            className="block text-sm font-medium text-[#0B0F19]"
          >
            6-digit code
          </label>
          <input
            id="verify-code"
            type="text"
            inputMode="numeric"
            maxLength={6}
            value={code}
            onChange={(e) => {
              const digits = e.target.value.replace(/\D/g, "").slice(0, 6);
              setCode(digits);
              if (error) setError("");
            }}
            placeholder="000000"
            className="mt-1.5 h-11 w-full rounded-lg border border-[#94A3B8] bg-white px-3.5 text-sm tracking-[0.2em] text-[#0B0F19] outline-none transition-colors focus:border-[#0B3575] focus:ring-2 focus:ring-[#0B3575]/15"
          />
          {error ? (
            <p className="mt-1 text-xs font-medium text-red-600">{error}</p>
          ) : null}
        </div>

        <button
          type="submit"
          className="h-11 w-full cursor-pointer rounded-lg bg-[#05070F] text-sm font-semibold text-white transition-colors hover:bg-[#141926]"
        >
          Verify and log in
        </button>
      </form>

      <div className="mt-4">
        <button
          type="button"
          onClick={handleResend}
          disabled={cooldown > 0}
          className="cursor-pointer text-sm font-medium text-[#0B0F19] hover:text-[#0B3575] hover:underline disabled:cursor-not-allowed disabled:text-[#6B7280]"
        >
          {cooldown > 0 ? `Resend code (${cooldown}s)` : "Resend code"}
        </button>
        {resentMessage ? (
          <p className="mt-2 text-xs font-medium text-emerald-700">
            {resentMessage}
          </p>
        ) : null}
      </div>
    </AuthSplitLayout>
  );
}
