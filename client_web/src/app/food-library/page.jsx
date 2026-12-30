"use client";

import { useState } from "react";
import { DashboardShell } from "@/components/DashboardShell";
import { FoodFormModal } from "@/components/FoodFormModal";
import { LoadingButton, Spinner } from "@/components/LoadingButton";
import { useAppContext } from "@/context/AppContext";
import { extractApiErrorMessage } from "@/lib/api";
import { filterFoods } from "@/utils/dashboardUtils";

/**
 * WEB17 (Food library) & WEB17-1 (Add/Edit food modal).
 */
export default function FoodLibraryPage() {
  const { foods, isLoadingData, addFood, updateFood, deleteFood } =
    useAppContext();

  const [search, setSearch] = useState("");
  const [modalState, setModalState] = useState({
    open: false,
    food: null,
    nonce: 0,
  });
  const [toast, setToast] = useState(null);

  const filteredFoods = filterFoods(foods, search);

  function showToast(type, text) {
    setToast({ type, text });
    window.setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 3500);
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
        showToast("success", `Updated "${data.name}".`);
      } else {
        await addFood(data);
        showToast("success", `Added "${data.name}" to the food library.`);
      }
      setModalState((prev) => ({ ...prev, open: false, food: null }));
    } catch (err) {
      const msg = extractApiErrorMessage(err, "Failed to save food item.");
      showToast("error", msg);
      throw new Error(msg);
    }
  }

  async function handleDelete(foodId) {
    try {
      await deleteFood(foodId);
      setModalState((prev) => ({ ...prev, open: false, food: null }));
      showToast("success", "Food item removed.");
    } catch (err) {
      const msg = extractApiErrorMessage(err, "Failed to delete food item.");
      showToast("error", msg);
      throw new Error(msg);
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

      {!isLoadingData ? (
        <p className="mt-3 text-xs font-medium text-[#4B5563]">
          Showing {filteredFoods.length} of {foods.length} food item
          {foods.length === 1 ? "" : "s"}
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
              {isLoadingData && foods.length === 0 ? (
                <tr>
                  <td
                    colSpan={9}
                    className="px-5 py-10 text-center text-sm text-[#4B5563]"
                  >
                    <span className="inline-flex items-center justify-center gap-2">
                      <Spinner size="sm" className="text-[#0B3575]" />
                      <span>Loading food library...</span>
                    </span>
                  </td>
                </tr>
              ) : filteredFoods.length === 0 ? (
                <tr>
                  <td
                    colSpan={9}
                    className="px-5 py-10 text-center text-sm text-[#6B7280]"
                  >
                    <p>
                      {search.trim()
                        ? "No foods match your search."
                        : "No food items added yet."}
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
