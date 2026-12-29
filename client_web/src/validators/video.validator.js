import { z } from "zod";

export const VIDEO_CATEGORIES = ["Upper body", "Lower body", "Full body", "Mobility"];
export const VIDEO_INTENSITIES = ["Easy", "Medium", "Hard"];

export const workoutVideoSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(2, "Title must be at least 2 characters")
      .max(100, "Title is too long"),
    category: z.enum(["Upper body", "Lower body", "Full body", "Mobility"]),
    intensity: z.enum(["Easy", "Medium", "Hard"]),
    duration: z
      .string()
      .trim()
      .regex(/^\d{1,2}:[0-5]\d$/, "Use mm:ss format (e.g. 10:00 or 08:30)"),
    fromWeek: z.preprocess(
      (val) => {
        if (val === "" || val === null || val === undefined) return NaN;
        return Number(val);
      },
      z
        .number({ error: "Week must be a number" })
        .int("Use a whole week number")
        .min(0, "Week cannot be negative")
        .max(104, "Week must be 104 or less"),
    ),
    sourceType: z.enum(["link", "file"]),
    videoUrl: z.string().trim().optional().default(""),
    fileName: z.string().trim().optional().default(""),
  })
  .superRefine((data, ctx) => {
    if (data.sourceType === "link") {
      if (!data.videoUrl) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Enter a YouTube or Vimeo link",
          path: ["videoUrl"],
        });
      } else {
        try {
          const parsed = new URL(data.videoUrl);
          if (!["http:", "https:"].includes(parsed.protocol)) {
            throw new Error("Invalid protocol");
          }
        } catch {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Enter a valid URL starting with https://",
            path: ["videoUrl"],
          });
        }
      }
    } else if (!data.fileName) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Select an MP4 or MOV video file",
        path: ["fileName"],
      });
    }
  });
