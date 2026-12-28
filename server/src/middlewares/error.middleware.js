import { env } from "../config/env.js";

export function errorMiddleware(err, _req, res, _next) {
  if (env.NODE_ENV !== "production") {
    console.error(err);
  }

  res.status(500).json({
    status: "error",
    message: env.NODE_ENV === "production" ? "Internal server error" : err.message,
  });
}
