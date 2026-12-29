import { z } from "zod";

export const profileSettingsSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, "Name must be at least 2 characters")
      .max(80, "Name is too long"),
    email: z
      .string()
      .trim()
      .email("Enter a valid email address"),
    currentPassword: z.string().optional().default(""),
    newPassword: z.string().optional().default(""),
    confirmPassword: z.string().optional().default(""),
  })
  .superRefine((data, ctx) => {
    if (data.newPassword) {
      if (!data.currentPassword || !data.currentPassword.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Current password is required to set a new password",
          path: ["currentPassword"],
        });
      }
      if (data.newPassword.length < 8) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "New password must be at least 8 characters",
          path: ["newPassword"],
        });
      } else if (!/[A-Za-z]/.test(data.newPassword) || !/\d/.test(data.newPassword)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "New password must include at least one letter and one number",
          path: ["newPassword"],
        });
      }
      if (data.newPassword !== data.confirmPassword) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Passwords do not match",
          path: ["confirmPassword"],
        });
      }
    }
  });

export const inviteStaffSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name is required"),
  email: z
    .string()
    .trim()
    .email("Enter a valid work email"),
  role: z.enum(["Doctor", "Nutritionist", "Admin"]),
});

const positiveNumber = (label) =>
  z.preprocess(
    (val) => {
      if (val === "" || val === null || val === undefined) return NaN;
      return Number(val);
    },
    z
      .number({ error: `${label} must be a number` })
      .refine((n) => Number.isFinite(n), { message: `${label} is required` })
      .positive(`${label} must be greater than 0`),
  );

export const dailyTargetsSchema = z.object({
  calories: positiveNumber("Calories"),
  protein: positiveNumber("Protein"),
  carbs: positiveNumber("Carbs"),
  fat: positiveNumber("Fat"),
  salt: positiveNumber("Salt"),
  fluid: positiveNumber("Fluid"),
});
