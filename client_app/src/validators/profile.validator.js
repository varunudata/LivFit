import { z } from "zod";

const positiveNumericString = (label) =>
  z
    .string()
    .trim()
    .min(1, `${label} is required`)
    .refine((val) => {
      const num = Number(val);
      return Number.isFinite(num) && num > 0;
    }, `${label} must be a valid positive number`);

export const meldInputSchema = z.object({
  inr: positiveNumericString("INR"),
  bilirubin: positiveNumericString("Bilirubin"),
  creatinine: positiveNumericString("Creatinine"),
  sodium: positiveNumericString("Sodium"),
});

export const editProfileSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters")
    .max(120, "Full name is too long"),
  phone: z
    .string()
    .trim()
    .max(30, "Phone number is too long")
    .optional(),
  surgeryWeek: z
    .string()
    .trim()
    .refine(
      (val) => val === "" || (/^\d+$/.test(val) && Number(val) >= 0 && Number(val) <= 520),
      "Recovery week must be a whole number",
    )
    .optional(),
});
