"use client";

import { Spinner } from "@/components/LoadingButton";

export function PeriodStepper({
  label,
  onPrev,
  onNext,
  disablePrev = false,
  disableNext = false,
  loading = false,
  loadingDirection = null,
}) {
  return (
    <div className="inline-flex items-center gap-2 text-sm font-bold text-[#0B0F19]">
      <button
        type="button"
        onClick={onPrev}
        disabled={disablePrev || loading}
        aria-label="Previous period"
        className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-[#0B3575] transition-colors hover:bg-[#E4EBF7] disabled:cursor-not-allowed disabled:opacity-45"
      >
        {loading && loadingDirection === "prev" ? <Spinner size="xs" /> : "‹"}
      </button>
      <span className="min-w-[116px] text-center">{label}</span>
      <button
        type="button"
        onClick={onNext}
        disabled={disableNext || loading}
        aria-label="Next period"
        className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-[#0B3575] transition-colors hover:bg-[#E4EBF7] disabled:cursor-not-allowed disabled:opacity-45"
      >
        {loading && loadingDirection === "next" ? <Spinner size="xs" /> : "›"}
      </button>
    </div>
  );
}
