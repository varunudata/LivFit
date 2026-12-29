import { z } from "zod";

const dateKeySchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must use YYYY-MM-DD format");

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
    meals: z.array(
      z.object({
        mealType: mealTypeEnum,
        notes: z.string().trim().max(300).optional(),
        items: z.array(
          z.object({
            foodItemId: z.string().uuid().nullable().optional(),
            customName: z.string().trim().max(120).optional(),
            quantity: z.coerce.number().finite().positive().max(100),
            unit: z.string().trim().max(40).optional(),
            calories: z.coerce.number().finite().min(0).optional(),
            proteinGrams: z.coerce.number().finite().min(0).optional(),
            carbsGrams: z.coerce.number().finite().min(0).optional(),
            fatGrams: z.coerce.number().finite().min(0).optional(),
            saltGrams: z.coerce.number().finite().min(0).optional(),
            fluidMl: z.coerce.number().finite().min(0).optional(),
          }),
        ),
      }),
    ),
  }),
});

export const dietSummarySchema = z.object({
  query: z.object({
    userId: z.string().uuid().optional(),
    period: z.enum(["daily", "weekly", "monthly"]).default("daily"),
    date: dateKeySchema.optional(),
  }),
});
