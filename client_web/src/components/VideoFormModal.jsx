"use client";

import { useEffect, useRef, useState } from "react";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { LoadingButton } from "@/components/LoadingButton";
import { Modal } from "@/components/Modal";
import {
  VIDEO_CATEGORIES,
  VIDEO_INTENSITIES,
  workoutVideoSchema,
} from "@/validators/video.validator";

/**
 * Matches WEB18-1 (Upload video) and also handles Edit + confirmed Delete.
 * Parent passes a unique `key` when opening for a new or different video.
 */
export function VideoFormModal({
  open,
  initialVideo = null,
  onSubmit,
  onDelete,
  onClose,
}) {
  const isEditing = Boolean(initialVideo);
  const [form, setForm] = useState({
    title: initialVideo?.title ?? "",
    category: initialVideo?.category ?? "Upper body",
    intensity: initialVideo?.intensity ?? "Easy",
    duration: initialVideo?.duration ?? "",
    fromWeek:
      initialVideo?.fromWeek !== undefined ? String(initialVideo.fromWeek) : "",
    sourceType: initialVideo?.sourceType ?? "link",
    videoUrl: initialVideo?.videoUrl ?? "https://",
    fileName: initialVideo?.fileName ?? "",
  });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  function updateField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  }

  function handleFileChange(event) {
    const file = event.target.files?.[0];
    updateField("fileName", file ? file.name : "");
  }

  async function handleFormSubmit(event) {
    event.preventDefault();
    if (submitting || deleting) return;
    if (form.sourceType === "file") {
      setErrors({
        fileName:
          "Direct video file upload is not supported by the server. Please select 'YouTube or Vimeo link' instead.",
      });
      return;
    }
    const parsed = workoutVideoSchema.safeParse(form);
    if (!parsed.success) {
      const flat = parsed.error.flatten().fieldErrors;
      setErrors({
        title: flat.title?.[0],
        category: flat.category?.[0],
        intensity: flat.intensity?.[0],
        duration: flat.duration?.[0],
        fromWeek: flat.fromWeek?.[0],
        videoUrl: flat.videoUrl?.[0],
        fileName: flat.fileName?.[0],
      });
      return;
    }
    setErrors({});
    setSubmitError("");
    setSubmitting(true);
    try {
      await onSubmit(parsed.data);
    } catch (err) {
      if (isMountedRef.current) {
        setSubmitError(err?.message || "Failed to save workout video.");
      }
    } finally {
      if (isMountedRef.current) {
        setSubmitting(false);
      }
    }
  }

  async function handleConfirmDelete() {
    if (deleting) return;
    setSubmitError("");
    setDeleting(true);
    try {
      await onDelete(initialVideo.id);
      if (isMountedRef.current) {
        setConfirmOpen(false);
      }
    } catch (err) {
      if (isMountedRef.current) {
        setConfirmOpen(false);
        setSubmitError(err?.message || "Failed to delete workout video.");
      }
    } finally {
      if (isMountedRef.current) {
        setDeleting(false);
      }
    }
  }

  const inputClass =
    "mt-1.5 h-11 w-full rounded-lg border border-[#94A3B8] bg-white px-3.5 text-sm text-[#0B0F19] outline-none transition-colors focus:border-[#0B3575] focus:ring-2 focus:ring-[#0B3575]/15";

  return (
    <>
      <Modal
        open={open}
        title={isEditing ? "Edit video" : "Upload video"}
        subtitle="Add a YouTube or Vimeo link, or upload a file."
        onClose={onClose}
        preventClose={submitting || deleting}
        maxWidthClass="max-w-[780px]"
      >
        <form onSubmit={handleFormSubmit} noValidate>
          <div>
            <label
              htmlFor="video-title"
              className="block text-sm font-medium text-[#0B0F19]"
            >
              Title
            </label>
            <input
              id="video-title"
              type="text"
              value={form.title}
              onChange={(e) => updateField("title", e.target.value)}
              placeholder="e.g. Seated shoulder press"
              className={inputClass}
            />
            {errors.title ? (
              <p className="mt-1 text-xs font-medium text-red-600">
                {errors.title}
              </p>
            ) : null}
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="video-category"
                className="block text-sm font-medium text-[#0B0F19]"
              >
                Category
              </label>
              <select
                id="video-category"
                value={form.category}
                onChange={(e) => updateField("category", e.target.value)}
                className={inputClass}
              >
                {VIDEO_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="video-intensity"
                className="block text-sm font-medium text-[#0B0F19]"
              >
                Intensity
              </label>
              <select
                id="video-intensity"
                value={form.intensity}
                onChange={(e) => updateField("intensity", e.target.value)}
                className={inputClass}
              >
                {VIDEO_INTENSITIES.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="video-duration"
                className="block text-sm font-medium text-[#0B0F19]"
              >
                Duration (mm:ss)
              </label>
              <input
                id="video-duration"
                type="text"
                value={form.duration}
                onChange={(e) => updateField("duration", e.target.value)}
                placeholder="Filled automatically, can be edited"
                className={inputClass}
              />
              {errors.duration ? (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {errors.duration}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="video-from-week"
                className="block text-sm font-medium text-[#0B0F19]"
              >
                Suitable from (weeks after surgery)
              </label>
              <input
                id="video-from-week"
                type="number"
                min="0"
                step="1"
                value={form.fromWeek}
                onChange={(e) => updateField("fromWeek", e.target.value)}
                placeholder="e.g. 4"
                className={inputClass}
              />
              {errors.fromWeek ? (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {errors.fromWeek}
                </p>
              ) : null}
            </div>
          </div>

          <fieldset className="mt-5 rounded-xl border border-[#CBD5E1] p-4">
            <legend className="px-2 text-sm font-semibold text-[#0B0F19]">
              Video source
            </legend>

            <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-[#0B0F19]">
              <input
                type="radio"
                name="sourceType"
                value="link"
                checked={form.sourceType === "link"}
                onChange={() => updateField("sourceType", "link")}
                className="h-4 w-4 accent-[#0B3575]"
              />
              YouTube or Vimeo link
            </label>

            <div className="mt-2.5 pl-6">
              <label
                htmlFor="video-url"
                className="block text-xs font-medium text-[#374151]"
              >
                Video URL
              </label>
              <input
                id="video-url"
                type="url"
                disabled={form.sourceType !== "link"}
                value={form.videoUrl}
                onChange={(e) => updateField("videoUrl", e.target.value)}
                placeholder="https://"
                className={`${inputClass} disabled:bg-slate-100 disabled:text-slate-400`}
              />
              {errors.videoUrl ? (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {errors.videoUrl}
                </p>
              ) : null}
            </div>

            <label className="mt-4 flex cursor-pointer items-center gap-2.5 text-sm font-medium text-[#0B0F19]">
              <input
                type="radio"
                name="sourceType"
                value="file"
                checked={form.sourceType === "file"}
                onChange={() => updateField("sourceType", "file")}
                className="h-4 w-4 accent-[#0B3575]"
              />
              Upload from this computer
            </label>

            <div className="mt-2 pl-6">
              <input
                type="file"
                accept="video/mp4,video/quicktime,.mp4,.mov"
                disabled={form.sourceType !== "file"}
                onChange={handleFileChange}
                className="block text-sm text-[#374151] file:mr-3 file:cursor-pointer file:rounded-md file:border file:border-[#94A3B8] file:bg-[#F2F5FB] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-[#0B0F19] hover:file:bg-[#E4EBF7] disabled:opacity-50"
              />
              {form.fileName ? (
                <p className="mt-1 text-xs font-medium text-[#0B3575]">
                  Selected: {form.fileName}
                </p>
              ) : null}
              <p className="mt-1 text-xs text-[#6B7280]">
                Direct video file storage is not enabled. Please use a YouTube or Vimeo link to persist videos in the backend.
              </p>
              {errors.fileName ? (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {errors.fileName}
                </p>
              ) : null}
            </div>
          </fieldset>

          {submitError ? (
            <div
              role="alert"
              className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-700"
            >
              {submitError}
            </div>
          ) : null}

          <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
            <div>
              {isEditing && onDelete ? (
                <button
                  type="button"
                  onClick={() => setConfirmOpen(true)}
                  disabled={submitting || deleting}
                  className="cursor-pointer rounded-lg px-3 py-2 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Delete video
                </button>
              ) : null}
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                disabled={submitting || deleting}
                className="cursor-pointer rounded-lg px-4 py-2.5 text-sm font-semibold text-[#0B3575] hover:bg-[#F2F5FB] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>
              <LoadingButton
                type="submit"
                loading={submitting}
                disabled={deleting}
                loadingText={isEditing ? "Saving..." : "Uploading..."}
                className="cursor-pointer rounded-lg bg-[#0B3575] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#082A5E]"
              >
                {isEditing ? "Save changes" : "Submit video"}
              </LoadingButton>
            </div>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete workout video"
        message={`Are you sure you want to remove "${initialVideo?.title}" from the workout video library?`}
        confirmLabel="Delete"
        loading={deleting}
        loadingLabel="Deleting..."
        onCancel={() => setConfirmOpen(false)}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
}
