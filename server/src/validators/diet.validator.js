import { z } from "zod";
import { isValidDateKey } from "../utils/dates.js";

const dateKeySchema = z
  .string()
  .refine(isValidDateKey, "Date must be a valid calendar date in YYYY-MM-DD format");

const boundedNutrient = z.coerce.number().finite().min(0).max(100000);

const mealTypeEnum = z.enum([
  "BREAKFAST",
  "MORNING_SNACK",
  "LUNCH",
  "EVENING_SNACK",
  "DINNER",
  "SNACK",
]);

export const listDietLogsSchema = z.object({
  query: z.object({
    userId: z.string().uuid().optional(),
    date: dateKeySchema.optional(),
    from: dateKeySchema.optional(),
    to: dateKeySchema.optional(),
  }),
});

export const putDietDaySchema = z.object({
  params: z.object({
    date: dateKeySchema,
  }),
  body: z.object({
    meals: z
      .array(
        z.object({
          mealType: mealTypeEnum,
          notes: z.string().trim().max(300).optional(),
          items: z
            .array(
              z.object({
                foodItemId: z.string().uuid().nullable().optional(),
                customName: z.string().trim().max(120).optional(),
                quantity: z.coerce.number().finite().positive().max(100),
                unit: z.string().trim().max(40).optional(),
                calories: boundedNutrient.optional(),
                proteinGrams: boundedNutrient.optional(),
                carbsGrams: boundedNutrient.optional(),
                fatGrams: boundedNutrient.optional(),
                saltGrams: boundedNutrient.optional(),
                fluidMl: boundedNutrient.optional(),
              }),
            )
            .max(50, "Too many items in a single meal"),
        }),
      )
      .max(10, "Too many meals in a single day"),
  }),
});

export const dietSummarySchema = z.object({
  query: z.object({
    userId: z.string().uuid().optional(),
    period: z.enum(["daily", "weekly", "monthly"]).default("daily"),
    date: dateKeySchema.optional(),
  }),
});
