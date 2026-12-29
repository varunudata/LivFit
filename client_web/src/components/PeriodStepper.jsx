"use client";

export function PeriodStepper({
  label,
  onPrev,
  onNext,
  disablePrev = false,
  disableNext = false,
}) {
  return (
    <div className="inline-flex items-center gap-2 text-sm font-bold text-[#0B0F19]">
      <button
        type="button"
        onClick={onPrev}
        disabled={disablePrev}
        aria-label="Previous period"
        className="cursor-pointer rounded-md px-1.5 py-0.5 text-[#0B3575] transition-colors hover:bg-[#E4EBF7] disabled:cursor-not-allowed disabled:opacity-35"
      >
        ‹
      </button>
      <span className="min-w-[116px] text-center">{label}</span>
      <button
        type="button"
        onClick={onNext}
        disabled={disableNext}
        aria-label="Next period"
        className="cursor-pointer rounded-md px-1.5 py-0.5 text-[#0B3575] transition-colors hover:bg-[#E4EBF7] disabled:cursor-not-allowed disabled:opacity-35"
      >
        ›
      </button>
    </div>
  );
}
