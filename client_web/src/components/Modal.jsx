"use client";

import { useEffect } from "react";

export function Modal({
  open,
  title,
  subtitle,
  onClose,
  preventClose = false,
  maxWidthClass = "max-w-[760px]",
  children,
}) {
  useEffect(() => {
    if (!open) return undefined;
    function handleKeyDown(event) {
      if (event.key === "Escape" && !preventClose) onClose();
    }
    document.addEventListener("keydown", handleKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose, preventClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#05070F]/45 p-4"
      onClick={preventClose ? undefined : onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className={`relative my-auto w-full ${maxWidthClass} rounded-2xl border border-[#E6ECF5] bg-white p-6 shadow-2xl sm:p-8`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-[20px] font-bold tracking-tight text-[#0B0F19] sm:text-[22px]">
              {title}
            </h2>
            {subtitle ? (
              <p className="mt-1.5 text-sm text-[#4B5563]">{subtitle}</p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={preventClose}
            className="shrink-0 cursor-pointer rounded-lg px-2 py-1 text-sm font-medium text-[#0B3575] transition-colors hover:bg-[#F2F5FB] disabled:cursor-not-allowed disabled:opacity-45"
          >
            × Close
          </button>
        </div>

        <div className="mt-5 max-h-[70vh] overflow-y-auto pr-1">{children}</div>
      </div>
    </div>
  );
}
