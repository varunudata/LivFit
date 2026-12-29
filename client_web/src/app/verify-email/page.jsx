"use client";

import { AuthSplitLayout } from "@/components/AuthSplitLayout";
import { LoadingLink } from "@/components/LoadingButton";

/**
 * WEB03 — Email verification notice (email OTP delivery is deferred beyond Phase 4).
 */
export default function VerifyEmailPage() {
  return (
    <AuthSplitLayout>
      <h2 className="text-[28px] font-bold tracking-tight text-[#0B0F19]">
        Verify your email
      </h2>
      <p className="mt-3 text-sm leading-6 text-[#4B5563]">
        Staff accounts registered with a valid admin invite code are activated
        immediately against the backend. Automated email OTP delivery is not
        configured yet.
      </p>
      <div className="mt-6 flex flex-col gap-3">
        <LoadingLink
          href="/overview"
          className="flex h-11 w-full items-center justify-center rounded-lg bg-[#05070F] text-sm font-semibold text-white transition-colors hover:bg-[#141926]"
        >
          Go to Overview
        </LoadingLink>
        <LoadingLink
          href="/login"
          className="text-sm font-medium text-[#1D4ED8] hover:underline"
        >
          Back to Log in
        </LoadingLink>
      </div>
    </AuthSplitLayout>
  );
}
