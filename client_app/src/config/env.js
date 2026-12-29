import { z } from "zod";

const envSchema = z.object({
  EXPO_PUBLIC_API_BASE_URL: z
    .string()
    .url("EXPO_PUBLIC_API_BASE_URL (or EXPO_PUBLIC_API_URL) must be a valid URL"),
});

export const env = envSchema.parse({
  EXPO_PUBLIC_API_BASE_URL:
    process.env.EXPO_PUBLIC_API_BASE_URL || process.env.EXPO_PUBLIC_API_URL,
});
