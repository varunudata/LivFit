import { z } from "zod";

const externalUrlSchema = z
  .string()
  .trim()
  .url("Video URL must be a valid URL")
  .refine(
    (url) => url.startsWith("https://") || url.startsWith("http://"),
    "Video URL must start with http:// or https://",
  );

export const listVideosSchema = z.object({
  query: z.object({
    search: z.string().trim().max(100).optional(),
    category: z.string().trim().max(60).optional(),
    intensity: z.string().trim().max(30).optional(),
    publishedOnly: z
      .enum(["true", "false"])
      .optional()
      .transform((v) => v === "true"),
  }),
});

export const createVideoSchema = z.object({
  body: z.object({
    title: z.string().trim().min(2, "Title is required").max(120),
    description: z.string().trim().max(500).optional(),
    category: z.string().trim().min(2).max(60),
    durationSeconds: z.coerce.number().int().positive().max(36000),
    videoUrl: externalUrlSchema,
    thumbnailUrl: z.string().trim().url().optional().nullable(),
    difficultyLevel: z.enum(["Easy", "Medium", "Hard"]),
    suitableFromWeek: z.coerce.number().int().min(0).max(104).default(0),
    estimatedCalories: z.coerce.number().int().min(0).max(5000).optional(),
    exercisesCount: z.coerce.number().int().min(1).max(100).default(1),
    setsCount: z.coerce.number().int().min(1).max(100).default(1),
    isPublished: z.boolean().default(true),
  }),
});

export const updateVideoSchema = z.object({
  params: z.object({
    videoId: z.string().uuid("Invalid video ID"),
  }),
  body: z
    .object({
      title: z.string().trim().min(2).max(120).optional(),
      description: z.string().trim().max(500).nullable().optional(),
      category: z.string().trim().min(2).max(60).optional(),
      durationSeconds: z.coerce.number().int().positive().max(36000).optional(),
      videoUrl: externalUrlSchema.optional(),
      thumbnailUrl: z.string().trim().url().nullable().optional(),
      difficultyLevel: z.enum(["Easy", "Medium", "Hard"]).optional(),
      suitableFromWeek: z.coerce.number().int().min(0).max(104).optional(),
      estimatedCalories: z.coerce.number().int().min(0).max(5000).optional(),
      exercisesCount: z.coerce.number().int().min(1).max(100).optional(),
      setsCount: z.coerce.number().int().min(1).max(100).optional(),
      isPublished: z.boolean().optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: "At least one field must be provided",
    }),
});

export const deleteVideoSchema = z.object({
  params: z.object({
    videoId: z.string().uuid("Invalid video ID"),
  }),
});
