import { z } from "zod";

const nonNegativeDecimal = z.coerce.number().finite().min(0).max(100000);

export const listFoodsSchema = z.object({
  query: z.object({
    search: z.string().trim().max(100).optional(),
    activeOnly: z
      .enum(["true", "false"])
      .optional()
      .transform((v) => v !== "false"),
  }),
});

export const createFoodSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2, "Food name is required").max(100),
    category: z.string().trim().max(60).optional(),
    servingUnit: z.string().trim().min(1, "Serving unit is required").max(40),
    servingSize: z.coerce.number().finite().positive().default(1),
    calories: nonNegativeDecimal,
    proteinGrams: nonNegativeDecimal,
    carbsGrams: nonNegativeDecimal,
    fatGrams: nonNegativeDecimal,
    saltGrams: nonNegativeDecimal.default(0),
    fluidMl: nonNegativeDecimal.default(0),
  }),
});

export const updateFoodSchema = z.object({
  params: z.object({
    foodId: z.string().uuid("Invalid food ID"),
  }),
  body: z
    .object({
      name: z.string().trim().min(2).max(100).optional(),
      category: z.string().trim().max(60).nullable().optional(),
      servingUnit: z.string().trim().min(1).max(40).optional(),
      servingSize: z.coerce.number().finite().positive().optional(),
      calories: nonNegativeDecimal.optional(),
      proteinGrams: nonNegativeDecimal.optional(),
      carbsGrams: nonNegativeDecimal.optional(),
      fatGrams: nonNegativeDecimal.optional(),
      saltGrams: nonNegativeDecimal.optional(),
      fluidMl: nonNegativeDecimal.optional(),
      isActive: z.boolean().optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: "At least one field must be provided",
    }),
});

export const deleteFoodSchema = z.object({
  params: z.object({
    foodId: z.string().uuid("Invalid food ID"),
  }),
});
