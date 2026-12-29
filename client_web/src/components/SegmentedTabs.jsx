"use client";

import { Spinner } from "@/components/LoadingButton";

export function SegmentedTabs({
  options,
  activeValue,
  onChange,
  ariaLabel,
  loading = false,
}) {
  return (
    <div
      className="flex flex-wrap items-center gap-2.5"
      role="tablist"
      aria-label={ariaLabel}
    >
      {options.map((opt) => {
        const value = typeof opt === "string" ? opt : opt.value;
        const label = typeof opt === "string" ? opt : opt.label;
        const isActive = value === activeValue;

        return (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-busy={(loading && isActive) || undefined}
            onClick={() => onChange(value)}
            className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold transition-colors ${
              isActive
                ? "bg-[#0B3575] text-white shadow-sm"
                : "border border-[#E6ECF5] bg-white text-[#0B3575] hover:bg-[#EAF0FA]"
            }`}
          >
            {loading && isActive ? <Spinner size="xs" /> : null}
            <span>{label}</span>
          </button>
        );
      })}
    </div>
  );
}
