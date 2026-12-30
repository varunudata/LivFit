"use client";

import { useState } from "react";
import { DashboardShell } from "@/components/DashboardShell";
import { LoadingButton, Spinner } from "@/components/LoadingButton";
import { VideoFormModal } from "@/components/VideoFormModal";
import { useAppContext } from "@/context/AppContext";
import { extractApiErrorMessage } from "@/lib/api";
import { filterVideos } from "@/utils/dashboardUtils";

/**
 * WEB18 (Workout videos) & WEB18-1 (Upload/Edit video modal).
 */
export default function WorkoutVideosPage() {
  const { videos, isLoadingData, addVideo, updateVideo, deleteVideo } =
    useAppContext();

  const [modalState, setModalState] = useState({
    open: false,
    video: null,
    nonce: 0,
  });
  const [toast, setToast] = useState(null);
  const [search, setSearch] = useState("");

  const filteredVideos = filterVideos(videos, { search });

  function showToast(type, text) {
    setToast({ type, text });
    window.setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 3500);
  }

  function handleOpenUpload() {
    setModalState((prev) => ({
      open: true,
      video: null,
      nonce: prev.nonce + 1,
    }));
  }

  function handleOpenEdit(video) {
    setModalState((prev) => ({
      open: true,
      video,
      nonce: prev.nonce + 1,
    }));
  }

  async function handleSubmit(data) {
    try {
      if (modalState.video) {
        await updateVideo(modalState.video.id, data);
        showToast("success", `Updated "${data.title}".`);
      } else {
        await addVideo(data);
        showToast("success", `Added "${data.title}".`);
      }
      setModalState((prev) => ({ ...prev, open: false, video: null }));
    } catch (err) {
      const msg = extractApiErrorMessage(err, "Failed to save workout video.");
      showToast("error", msg);
      throw new Error(msg);
    }
  }

  async function handleDelete(videoId) {
    try {
      await deleteVideo(videoId);
      setModalState((prev) => ({ ...prev, open: false, video: null }));
      showToast("success", "Workout video removed.");
    } catch (err) {
      const msg = extractApiErrorMessage(err, "Failed to delete workout video.");
      showToast("error", msg);
      throw new Error(msg);
    }
  }

  return (
    <DashboardShell title="Workout videos">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-[#374151]">
          Filters in the app use these tags
        </p>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search videos"
            aria-label="Search workout videos"
            className="h-11 w-full rounded-lg border border-[#94A3B8] bg-white px-3.5 text-sm text-[#0B0F19] outline-none focus:border-[#0B3575] focus:ring-2 focus:ring-[#0B3575]/15 sm:w-[210px]"
          />
          <LoadingButton
            type="button"
            onClick={handleOpenUpload}
            className="h-11 shrink-0 cursor-pointer rounded-lg bg-[#0B3575] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#082A5E]"
          >
            + Upload video
          </LoadingButton>
        </div>
      </div>

      {!isLoadingData ? (
        <p className="mt-3 text-xs font-medium text-[#4B5563]">
          Showing {filteredVideos.length} of {videos.length} video
          {videos.length === 1 ? "" : "s"}
        </p>
      ) : null}

      {toast ? (
        <div
          role={toast.type === "error" ? "alert" : "status"}
          className={`mt-4 rounded-xl border px-4 py-2.5 text-sm font-medium ${
            toast.type === "error"
              ? "border-red-200 bg-red-50 text-red-700"
              : "border-emerald-200 bg-emerald-50 text-emerald-800"
          }`}
        >
          {toast.text}
        </div>
      ) : null}

      <div className="mt-3 overflow-hidden rounded-2xl border border-[#E6ECF5] bg-white shadow-[0_1px_3px_rgba(11,53,117,0.06)]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E6ECF5] text-[#0B0F19]">
                <th className="px-5 py-4 font-bold">Title</th>
                <th className="px-5 py-4 font-bold">Category</th>
                <th className="px-5 py-4 font-bold">Duration</th>
                <th className="px-5 py-4 font-bold">Intensity</th>
                <th className="px-5 py-4 font-bold">From week</th>
                <th className="px-5 py-4 font-bold">Action</th>
              </tr>
            </thead>
            <tbody>
              {isLoadingData && videos.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-10 text-center text-sm text-[#4B5563]"
                  >
                    <span className="inline-flex items-center justify-center gap-2">
                      <Spinner size="sm" className="text-[#0B3575]" />
                      <span>Loading workout videos...</span>
                    </span>
                  </td>
                </tr>
              ) : filteredVideos.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-10 text-center text-sm text-[#6B7280]"
                  >
                    <p>
                      {search.trim()
                        ? "No videos match your search."
                        : "No workout videos added yet."}
                    </p>
                    {search.trim() ? (
                      <button
                        type="button"
                        onClick={() => setSearch("")}
                        className="mt-2.5 cursor-pointer text-xs font-semibold text-[#0B3575] hover:underline"
                      >
                        Clear search
                      </button>
                    ) : null}
                  </td>
                </tr>
              ) : (
                filteredVideos.map((video) => (
                  <tr
                    key={video.id}
                    className="border-b border-[#EDF1F7] last:border-b-0 hover:bg-[#F8FAFD]"
                  >
                    <td className="px-5 py-4 text-[#0B0F19]">{video.title}</td>
                    <td className="px-5 py-4 text-[#374151]">
                      {video.category}
                    </td>
                    <td className="px-5 py-4 text-[#0B0F19]">
                      {video.durationLabel}
                    </td>
                    <td className="px-5 py-4 text-[#0B0F19]">
                      {video.intensity}
                    </td>
                    <td className="px-5 py-4 text-[#0B0F19]">
                      {video.fromWeek}
                    </td>
                    <td className="px-5 py-4">
                      <LoadingButton
                        type="button"
                        spinnerSize="xs"
                        onClick={() => handleOpenEdit(video)}
                        className="cursor-pointer font-medium text-[#0B0F19] hover:text-[#0B3575] hover:underline"
                      >
                        Edit
                      </LoadingButton>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modalState.open ? (
        <VideoFormModal
          key={`video-modal-${modalState.nonce}`}
          open={modalState.open}
          initialVideo={modalState.video}
          onSubmit={handleSubmit}
          onDelete={handleDelete}
          onClose={() =>
            setModalState((prev) => ({ ...prev, open: false, video: null }))
          }
        />
      ) : null}
    </DashboardShell>
  );
}
