import { z } from "zod";

export const HELP_PRIORITIES = ["LOW", "MEDIUM", "HIGH", "URGENT"];

export const createHelpRequestSchema = z.object({
  subject: z
    .string()
    .trim()
    .min(2, "Subject must be at least 2 characters")
    .max(160, "Subject is too long"),
  body: z
    .string()
    .trim()
    .min(1, "Message is required")
    .max(2000, "Message is too long"),
  priority: z.enum(HELP_PRIORITIES).default("MEDIUM"),
});

export const replyHelpRequestSchema = z.object({
  body: z
    .string()
    .trim()
    .min(1, "Reply cannot be empty")
    .max(2000, "Reply is too long"),
});
