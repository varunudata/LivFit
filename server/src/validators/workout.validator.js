import { z } from "zod";
import { isValidDateKey } from "../utils/dates.js";

const dateKeySchema = z
  .string()
  .refine(isValidDateKey, "Date must be a valid calendar date in YYYY-MM-DD format");

export const listWorkoutsSchema = z.object({
  query: z.object({
    userId: z.string().uuid().optional(),
    from: dateKeySchema.optional(),
    to: dateKeySchema.optional(),
  }),
});

export const createWorkoutSessionSchema = z.object({
  body: z.object({
    workoutVideoId: z.string().uuid().nullable().optional(),
    title: z.string().trim().min(2, "Title is required").max(150),
    category: z.string().trim().max(60).optional(),
    intensity: z.string().trim().max(30).optional(),
    performedAt: z.string().datetime().optional(),
    durationMinutes: z.coerce.number().int().positive().max(600),
    caloriesBurned: z.coerce.number().int().min(0).max(5000).optional(),
    exercisesCount: z.coerce.number().int().min(1).max(100).default(1),
    setsCount: z.coerce.number().int().min(1).max(100).default(1),
    completed: z.boolean().default(true),
    notes: z.string().trim().max(500).optional(),
  }),
});

export const workoutSummarySchema = z.object({
  query: z.object({
    userId: z.string().uuid().optional(),
    period: z.enum(["daily", "weekly", "monthly"]).default("daily"),
    date: dateKeySchema.optional(),
  }),
});
