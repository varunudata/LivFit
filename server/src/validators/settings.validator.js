import { z } from "zod";

export const updateMySettingsSchema = z.object({
  body: z
    .object({
      emailNotifications: z.boolean().optional(),
      pushNotifications: z.boolean().optional(),
      measurementSystem: z.enum(["metric", "imperial"]).optional(),
      timezone: z.string().trim().min(1).max(60).optional(),
      preferences: z
        .record(z.string(), z.unknown())
        .refine(
          (val) => {
            try {
              return JSON.stringify(val).length <= 8192;
            } catch {
              return false;
            }
          },
          "Preferences payload is too large",
        )
        .optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: "At least one setting must be provided",
    }),
});

export const updateTargetsSchema = z.object({
  body: z.object({
    calories: z.coerce.number().finite().positive().max(10000),
    protein: z.coerce.number().finite().positive().max(1000),
    carbs: z.coerce.number().finite().positive().max(2000),
    fat: z.coerce.number().finite().positive().max(1000),
    salt: z.coerce.number().finite().positive().max(100),
    fluid: z.coerce.number().finite().positive().max(15000),
  }),
});
