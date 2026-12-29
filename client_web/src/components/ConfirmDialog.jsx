"use client";

import { LoadingButton } from "@/components/LoadingButton";
import { Modal } from "@/components/Modal";

export function ConfirmDialog({
  open,
  title = "Confirm action",
  message,
  confirmLabel = "Delete",
  loading = false,
  loadingLabel,
  onConfirm,
  onCancel,
}) {
  return (
    <Modal
      open={open}
      title={title}
      onClose={onCancel}
      preventClose={loading}
      maxWidthClass="max-w-[440px]"
    >
      <p className="text-sm leading-6 text-[#374151]">{message}</p>
      <div className="mt-6 flex items-center justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          disabled={loading}
          className="cursor-pointer rounded-xl px-4 py-2.5 text-sm font-semibold text-[#0B3575] hover:bg-[#F2F5FB] disabled:cursor-not-allowed disabled:opacity-50"
        >
          Cancel
        </button>
        <LoadingButton
          type="button"
          loading={loading}
          loadingText={loadingLabel || `${confirmLabel}...`}
          onClick={onConfirm}
          className="cursor-pointer rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-700"
        >
          {confirmLabel}
        </LoadingButton>
      </div>
    </Modal>
  );
}
