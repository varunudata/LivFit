import { z } from "zod";

const nonNegativeNumber = (label) =>
  z.preprocess(
    (val) => {
      if (val === "" || val === null || val === undefined) return NaN;
      return typeof val === "string" ? Number(val.trim()) : Number(val);
    },
    z
      .number({ error: `${label} must be a number` })
      .refine((n) => Number.isFinite(n), { message: `${label} is required` })
      .min(0, `${label} cannot be negative`),
  );

export const FOOD_UNITS = [
  "piece",
  "bowl",
  "glass",
  "cup",
  "serving",
  "100 g",
  "tbsp",
];

export const foodItemSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Food name must be at least 2 characters")
    .max(80, "Food name is too long"),
  unit: z.string().trim().min(1, "Serving unit is required"),
  kcal: nonNegativeNumber("Calories"),
  protein: nonNegativeNumber("Protein"),
  carbs: nonNegativeNumber("Carbs"),
  fat: nonNegativeNumber("Fat"),
  salt: nonNegativeNumber("Salt"),
  fluid: nonNegativeNumber("Fluid"),
});
