import { z } from "zod";

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Please enter a valid email address"),
  password: z
    .string()
    .min(1, "Password is required")
    .max(128, "Password is too long"),
  rememberMe: z.boolean().optional(),
});

export const signUpSchema = z
  .object({
    channel: z.enum(["email", "phone"]).default("email"),
    fullName: z
      .string()
      .trim()
      .min(2, "Please enter your full name")
      .max(120, "Name is too long"),
    contact: z.string().trim().min(1, "Please enter your email or phone number"),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(128, "Password must be 128 characters or fewer")
      .regex(/[A-Za-z]/, "Password must include at least one letter")
      .regex(/\d/, "Password must include at least one number"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
    acceptedTerms: z.literal(true, {
      errorMap: () => ({
        message: "Please accept the Terms and Privacy Policy",
      }),
    }),
  })
  .superRefine((data, ctx) => {
    if (data.channel === "email") {
      const emailCheck = z.string().email().safeParse(data.contact);
      if (!emailCheck.success) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["contact"],
          message: "Please enter a valid email address",
        });
      }
    } else {
      const digits = data.contact.replace(/[\s\-()]/g, "");
      if (!/^\+?\d{7,15}$/.test(digits)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["contact"],
          message: "Please enter a valid phone number",
        });
      }
    }

    if (data.password !== data.confirmPassword) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["confirmPassword"],
        message: "Passwords do not match",
      });
    }
  });

export const otpSchema = z.object({
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Please enter the 6-digit verification code"),
});
