"use client";

import { useState } from "react";
import { DashboardShell } from "@/components/DashboardShell";
import { FoodFormModal } from "@/components/FoodFormModal";
import { LoadingButton } from "@/components/LoadingButton";
import { useAppContext } from "@/context/AppContext";
import { filterFoods } from "@/utils/dashboardUtils";

/**
 * WEB17 (Food library) & WEB17-1 (Add/Edit food modal).
 */
export default function FoodLibraryPage() {
  const { foods, addFood, updateFood, deleteFood } = useAppContext();

  const [search, setSearch] = useState("");
  const [modalState, setModalState] = useState({
    open: false,
    food: null,
    nonce: 0,
  });
  const [toast, setToast] = useState("");

  const filteredFoods = filterFoods(foods, search);

  function showToast(message) {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? "" : prev));
    }, 3000);
  }

  function handleOpenAdd() {
    setModalState((prev) => ({
      open: true,
      food: null,
      nonce: prev.nonce + 1,
    }));
  }

  function handleOpenEdit(food) {
    setModalState((prev) => ({
      open: true,
      food,
      nonce: prev.nonce + 1,
    }));
  }

  async function handleSubmit(data) {
    try {
      if (modalState.food) {
        await updateFood(modalState.food.id, data);
        showToast(`Updated "${data.name}".`);
      } else {
        await addFood(data);
        showToast(`Added "${data.name}" to the food library.`);
      }
      setModalState((prev) => ({ ...prev, open: false, food: null }));
    } catch (err) {
      showToast(err?.response?.data?.message || "Failed to save food item.");
    }
  }

  async function handleDelete(foodId) {
    try {
      await deleteFood(foodId);
      setModalState((prev) => ({ ...prev, open: false, food: null }));
      showToast("Food item removed.");
    } catch (err) {
      showToast(err?.response?.data?.message || "Failed to delete food item.");
    }
  }

  return (
    <DashboardShell title="Food library">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search food"
          aria-label="Search food library"
          className="h-11 w-full rounded-lg border border-[#374151] bg-white px-3.5 text-sm text-[#0B0F19] outline-none transition-colors focus:border-[#0B3575] focus:ring-2 focus:ring-[#0B3575]/15 sm:w-[260px]"
        />

        <LoadingButton
          type="button"
          onClick={handleOpenAdd}
          className="h-11 cursor-pointer rounded-lg bg-[#0B3575] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#082A5E]"
        >
          + Add food
        </LoadingButton>
      </div>

      {toast ? (
        <div
          role="status"
          className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-800"
        >
          {toast}
        </div>
      ) : null}

      <div className="mt-5 overflow-hidden rounded-2xl border border-[#E6ECF5] bg-white shadow-[0_1px_3px_rgba(11,53,117,0.06)]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E6ECF5] text-[#0B0F19]">
                <th className="px-5 py-4 font-bold">Food</th>
                <th className="px-4 py-4 font-bold">Per</th>
                <th className="px-4 py-4 font-bold">kcal</th>
                <th className="px-4 py-4 font-bold">Protein</th>
                <th className="px-4 py-4 font-bold">Carbs</th>
                <th className="px-4 py-4 font-bold">Fat</th>
                <th className="px-4 py-4 font-bold">Salt</th>
                <th className="px-4 py-4 font-bold">Fluid</th>
                <th className="px-5 py-4 font-bold">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredFoods.length === 0 ? (
                <tr>
                  <td
                    colSpan={9}
                    className="px-5 py-10 text-center text-sm text-[#6B7280]"
                  >
                    No foods match your search.
                  </td>
                </tr>
              ) : (
                filteredFoods.map((food) => (
                  <tr
                    key={food.id}
                    className="border-b border-[#EDF1F7] last:border-b-0 hover:bg-[#F8FAFD]"
                  >
                    <td className="px-5 py-3.5 text-[#0B0F19]">{food.name}</td>
                    <td className="px-4 py-3.5 text-[#374151]">{food.unit}</td>
                    <td className="px-4 py-3.5 text-[#0B0F19]">{food.kcal}</td>
                    <td className="px-4 py-3.5 text-[#0B0F19]">
                      {food.protein}
                    </td>
                    <td className="px-4 py-3.5 text-[#0B0F19]">{food.carbs}</td>
                    <td className="px-4 py-3.5 text-[#0B0F19]">{food.fat}</td>
                    <td className="px-4 py-3.5 text-[#0B0F19]">{food.salt}</td>
                    <td className="px-4 py-3.5 text-[#0B0F19]">{food.fluid}</td>
                    <td className="px-5 py-3.5">
                      <LoadingButton
                        type="button"
                        spinnerSize="xs"
                        onClick={() => handleOpenEdit(food)}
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
        <FoodFormModal
          key={`food-modal-${modalState.nonce}`}
          open={modalState.open}
          initialFood={modalState.food}
          onSubmit={handleSubmit}
          onDelete={handleDelete}
          onClose={() =>
            setModalState((prev) => ({ ...prev, open: false, food: null }))
          }
        />
      ) : null}
    </DashboardShell>
  );
}
