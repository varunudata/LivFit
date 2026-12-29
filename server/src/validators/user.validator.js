import { z } from "zod";
import { isValidDateKey } from "../utils/dates.js";

const uuidSchema = z.string().uuid("Invalid user ID format");

export const getUserByIdSchema = z.object({
  params: z.object({
    userId: uuidSchema,
  }),
});

export const listUsersSchema = z.object({
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    role: z.enum(["DONOR", "RECIPIENT", "STAFF", "ADMIN"]).optional(),
    status: z.enum(["ACTIVE", "INACTIVE", "SUSPENDED"]).optional(),
    search: z.string().trim().max(100).optional(),
  }),
});

export const updateProfileSchema = z.object({
  body: z
    .object({
      firstName: z.string().trim().min(1).max(100).optional(),
      lastName: z.string().trim().min(1).max(100).optional(),
      displayName: z.string().trim().min(1).max(100).nullable().optional(),
      phone: z.string().trim().max(30).nullable().optional(),
      dateOfBirth: z
        .string()
        .refine(
          isValidDateKey,
          "dateOfBirth must be a valid calendar date in YYYY-MM-DD format",
        )
        .nullable()
        .optional(),
      preferredLanguage: z.string().trim().min(2).max(10).optional(),
      surgeryWeek: z.coerce.number().int().min(0).max(520).nullable().optional(),
      // Donors and Recipients may update their own role during onboarding only
      role: z.enum(["DONOR", "RECIPIENT"]).optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: "At least one profile field must be provided",
    }),
});

export const updateUserByStaffSchema = z.object({
  params: z.object({
    userId: uuidSchema,
  }),
  body: z
    .object({
      firstName: z.string().trim().min(1).max(100).optional(),
      lastName: z.string().trim().min(1).max(100).optional(),
      displayName: z.string().trim().min(1).max(100).nullable().optional(),
      phone: z.string().trim().max(30).nullable().optional(),
      surgeryWeek: z.coerce.number().int().min(0).max(520).nullable().optional(),
      meldAtSetup: z.coerce.number().int().min(6).max(40).nullable().optional(),
      status: z.enum(["ACTIVE", "INACTIVE", "SUSPENDED"]).optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: "At least one field must be provided",
    }),
});

export const correctUserRoleSchema = z.object({
  params: z.object({
    userId: uuidSchema,
  }),
  body: z.object({
    role: z.enum(["DONOR", "RECIPIENT"]),
    reason: z.string().trim().min(1).max(500).optional(),
  }),
});

export const createStaffSchema = z.object({
  body: z.object({
    fullName: z.string().trim().min(2, "Full name is required").max(120),
    email: z.string().trim().toLowerCase().email("Valid email is required").max(255),
    role: z.enum(["STAFF", "ADMIN"]).default("STAFF"),
    temporaryPassword: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(128)
      .regex(/[A-Za-z]/, "Password must contain at least one letter")
      .regex(/\d/, "Password must contain at least one number")
      .optional(),
  }),
});
