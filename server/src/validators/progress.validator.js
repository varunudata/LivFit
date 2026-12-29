import { z } from "zod";

export const listProgressSchema = z.object({
  query: z.object({
    userId: z.string().uuid().optional(),
    metricType: z
      .enum(["WEIGHT", "HYDRATION", "STEPS", "ACTIVITY_MINUTES", "CUSTOM"])
      .optional(),
  }),
});

export const createProgressSchema = z.object({
  body: z.object({
    metricType: z
      .enum(["WEIGHT", "HYDRATION", "STEPS", "ACTIVITY_MINUTES", "CUSTOM"])
      .default("CUSTOM"),
    metricLabel: z.string().trim().min(1).max(140),
    value: z.coerce.number().finite().min(-1000000).max(1000000).default(1),
    unit: z.string().trim().max(30).optional(),
    recordedAt: z.string().datetime().optional(),
    notes: z.string().trim().max(2000).optional(),
  }),
});

export const deleteProgressSchema = z.object({
  params: z.object({
    entryId: z.string().uuid("Invalid entry ID"),
  }),
});
