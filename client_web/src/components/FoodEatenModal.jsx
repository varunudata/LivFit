"use client";

import { Modal } from "@/components/Modal";

/**
 * Matches WEB10-1 (Food, week) and WEB11-1 (Food, month).
 */
export function FoodEatenModal({ open, data, onClose }) {
  if (!data) return null;

  return (
    <Modal
      open={open}
      title={`Food eaten, ${data.periodLabel}`}
      subtitle={data.subtitle}
      onClose={onClose}
      maxWidthClass="max-w-[780px]"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-[#EDF1F7] bg-[#F8FAFD] px-4 py-3.5">
          <p className="text-xs font-medium text-[#4B5563]">Water</p>
          <p className="mt-1 text-2xl font-bold text-[#0B0F19]">{data.waterL}</p>
        </div>
        <div className="rounded-xl border border-[#EDF1F7] bg-[#F8FAFD] px-4 py-3.5">
          <p className="text-xs font-medium text-[#4B5563]">
            Total fluids, food and drink
          </p>
          <p className="mt-1 text-2xl font-bold text-[#0B0F19]">
            {data.totalFluidsL}
          </p>
        </div>
        <div className="rounded-xl border border-[#EDF1F7] bg-[#F8FAFD] px-4 py-3.5">
          <p className="text-xs font-medium text-[#4B5563]">Different foods</p>
          <p className="mt-1 text-2xl font-bold text-[#0B0F19]">
            {data.differentFoods}
          </p>
        </div>
      </div>

      <div className="mt-6 overflow-x-auto">
        {!data.rows || data.rows.length === 0 ? (
          <p className="py-8 text-center text-sm text-[#6B7280]">
            No foods logged during this period.
          </p>
        ) : (
          <table className="w-full min-w-[440px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E6ECF5] text-[#0B0F19]">
                <th className="py-3 pr-4 font-bold">Food</th>
                <th className="py-3 pr-4 font-bold">Total eaten</th>
                <th className="py-3 font-bold">Unit</th>
              </tr>
            </thead>
            <tbody>
              {data.rows.map((row) => (
                <tr
                  key={row.food}
                  className="border-b border-[#EDF1F7] last:border-b-0"
                >
                  <td className="py-3 pr-4 text-[#0B0F19]">{row.food}</td>
                  <td className="py-3 pr-4 text-[#0B0F19]">{row.total}</td>
                  <td className="py-3 text-[#374151]">{row.unit}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </Modal>
  );
}
