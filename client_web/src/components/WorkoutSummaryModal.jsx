"use client";

import { Modal } from "@/components/Modal";

/**
 * Matches WEB13-1 (Workouts, week) and WEB14-1 (Workouts, month).
 */
export function WorkoutSummaryModal({ open, data, onClose }) {
  if (!data) return null;

  return (
    <Modal
      open={open}
      title={`Workouts done, ${data.periodLabel}`}
      subtitle={data.subtitle}
      onClose={onClose}
      maxWidthClass="max-w-[780px]"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-[#EDF1F7] bg-[#F8FAFD] px-4 py-3.5">
          <p className="text-xs font-medium text-[#4B5563]">Upper body</p>
          <p className="mt-1 text-2xl font-bold text-[#0B0F19]">
            {data.upperCount}
          </p>
        </div>
        <div className="rounded-xl border border-[#EDF1F7] bg-[#F8FAFD] px-4 py-3.5">
          <p className="text-xs font-medium text-[#4B5563]">Lower body</p>
          <p className="mt-1 text-2xl font-bold text-[#0B0F19]">
            {data.lowerCount}
          </p>
        </div>
      </div>

      <div className="mt-6 overflow-x-auto">
        {data.rows.length === 0 ? (
          <p className="py-8 text-center text-sm text-[#6B7280]">
            No workouts recorded during this period.
          </p>
        ) : (
          <table className="w-full min-w-[480px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E6ECF5] text-[#0B0F19]">
                <th className="py-3 pr-4 font-bold">Category</th>
                <th className="py-3 pr-4 font-bold">Workout</th>
                <th className="py-3 pr-4 font-bold">Times done</th>
                <th className="py-3 font-bold">Total time</th>
              </tr>
            </thead>
            <tbody>
              {data.rows.map((row) => (
                <tr
                  key={`${row.category}-${row.workout}`}
                  className="border-b border-[#EDF1F7] last:border-b-0"
                >
                  <td className="py-3 pr-4 text-[#0B0F19]">{row.category}</td>
                  <td className="py-3 pr-4 text-[#0B0F19]">{row.workout}</td>
                  <td className="py-3 pr-4 text-[#0B0F19]">{row.timesDone}</td>
                  <td className="py-3 text-[#374151]">{row.totalTime}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </Modal>
  );
}
