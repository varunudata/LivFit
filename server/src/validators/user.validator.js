import { z } from "zod";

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
        .regex(/^\d{4}-\d{2}-\d{2}$/, "dateOfBirth must use YYYY-MM-DD format")
        .nullable()
        .optional(),
      preferredLanguage: z.string().trim().min(2).max(10).optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: "At least one profile field must be provided",
    }),
});
