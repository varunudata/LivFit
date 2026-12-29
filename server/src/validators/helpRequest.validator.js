import { z } from "zod";

export const listHelpRequestsSchema = z.object({
  query: z.object({
    status: z.enum(["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"]).optional(),
  }),
});

export const createHelpRequestSchema = z.object({
  body: z.object({
    subject: z.string().trim().min(2, "Subject is required").max(160),
    body: z.string().trim().min(1, "Message body is required").max(2000),
    priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).default("MEDIUM"),
  }),
});

export const addHelpMessageSchema = z.object({
  params: z.object({
    requestId: z.string().uuid("Invalid help request ID"),
  }),
  body: z.object({
    body: z.string().trim().min(1, "Message cannot be empty").max(2000),
  }),
});

export const updateHelpStatusSchema = z.object({
  params: z.object({
    requestId: z.string().uuid("Invalid help request ID"),
  }),
  body: z.object({
    status: z.enum(["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"]),
  }),
});

export const helpRequestIdParamSchema = z.object({
  params: z.object({
    requestId: z.string().uuid("Invalid help request ID"),
  }),
});
