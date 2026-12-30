"use client";

import { useEffect, useRef, useState } from "react";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { LoadingButton } from "@/components/LoadingButton";
import { Modal } from "@/components/Modal";
import { FOOD_UNITS, foodItemSchema } from "@/validators/food.validator";

/**
 * Matches WEB17-1 (Add food) and also handles Edit + confirmed Delete.
 * Parent passes a unique `key` when opening for a new or different food item.
 */
export function FoodFormModal({
  open,
  initialFood = null,
  onSubmit,
  onDelete,
  onClose,
}) {
  const isEditing = Boolean(initialFood);
  const [form, setForm] = useState({
    name: initialFood?.name ?? "",
    unit: initialFood?.unit ?? "piece",
    kcal: initialFood?.kcal !== undefined ? String(initialFood.kcal) : "",
    protein:
      initialFood?.protein !== undefined ? String(initialFood.protein) : "",
    carbs: initialFood?.carbs !== undefined ? String(initialFood.carbs) : "",
    fat: initialFood?.fat !== undefined ? String(initialFood.fat) : "",
    salt: initialFood?.salt !== undefined ? String(initialFood.salt) : "",
    fluid: initialFood?.fluid !== undefined ? String(initialFood.fluid) : "",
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

  async function handleFormSubmit(event) {
    event.preventDefault();
    if (submitting || deleting) return;
    const parsed = foodItemSchema.safeParse(form);
    if (!parsed.success) {
      const flat = parsed.error.flatten().fieldErrors;
      setErrors({
        name: flat.name?.[0],
        unit: flat.unit?.[0],
        kcal: flat.kcal?.[0],
        protein: flat.protein?.[0],
        carbs: flat.carbs?.[0],
        fat: flat.fat?.[0],
        salt: flat.salt?.[0],
        fluid: flat.fluid?.[0],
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
        setSubmitError(err?.message || "Failed to save food item.");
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
      await onDelete(initialFood.id);
      if (isMountedRef.current) {
        setConfirmOpen(false);
      }
    } catch (err) {
      if (isMountedRef.current) {
        setConfirmOpen(false);
        setSubmitError(err?.message || "Failed to delete food item.");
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
        title={isEditing ? "Edit food" : "Add food"}
        subtitle="All fields are required. Enter the values for one serving unit."
        onClose={onClose}
        preventClose={submitting || deleting}
        maxWidthClass="max-w-[780px]"
      >
        <form onSubmit={handleFormSubmit} noValidate>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="food-name"
                className="block text-sm font-medium text-[#0B0F19]"
              >
                Food name
              </label>
              <input
                id="food-name"
                type="text"
                value={form.name}
                onChange={(e) => updateField("name", e.target.value)}
                placeholder="e.g. Oats porridge (bowl)"
                className={inputClass}
              />
              {errors.name ? (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {errors.name}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="food-unit"
                className="block text-sm font-medium text-[#0B0F19]"
              >
                Values are per
              </label>
              <select
                id="food-unit"
                value={form.unit}
                onChange={(e) => updateField("unit", e.target.value)}
                className={inputClass}
              >
                {FOOD_UNITS.map((unit) => (
                  <option key={unit} value={unit}>
                    {unit[0].toUpperCase() + unit.slice(1)}
                  </option>
                ))}
              </select>
              {errors.unit ? (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {errors.unit}
                </p>
              ) : null}
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              { key: "kcal", label: "Calories (kcal)", step: "1" },
              { key: "protein", label: "Protein (g)", step: "0.1" },
              { key: "carbs", label: "Carbs (g)", step: "0.1" },
              { key: "fat", label: "Fat (g)", step: "0.1" },
              { key: "salt", label: "Salt (g)", step: "0.1" },
              { key: "fluid", label: "Fluid (ml)", step: "1" },
            ].map((field) => (
              <div key={field.key}>
                <label
                  htmlFor={`food-${field.key}`}
                  className="block text-sm font-medium text-[#0B0F19]"
                >
                  {field.label}
                </label>
                <input
                  id={`food-${field.key}`}
                  type="number"
                  step={field.step}
                  min="0"
                  value={form[field.key]}
                  onChange={(e) => updateField(field.key, e.target.value)}
                  placeholder="0"
                  className={inputClass}
                />
                {errors[field.key] ? (
                  <p className="mt-1 text-xs font-medium text-red-600">
                    {errors[field.key]}
                  </p>
                ) : null}
              </div>
            ))}
          </div>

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
                  Delete food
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
                loadingText={isEditing ? "Saving..." : "Submitting..."}
                className="cursor-pointer rounded-lg bg-[#0B3575] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#082A5E]"
              >
                {isEditing ? "Save changes" : "Submit food"}
              </LoadingButton>
            </div>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete food item"
        message={`Are you sure you want to remove "${initialFood?.name}" from the food library?`}
        confirmLabel="Delete"
        loading={deleting}
        loadingLabel="Deleting..."
        onCancel={() => setConfirmOpen(false)}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
}
