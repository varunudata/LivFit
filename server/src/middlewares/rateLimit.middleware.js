import { env } from "../config/env.js";
import { AppError } from "../utils/appError.js";

/**
 * Lightweight zero-dependency sliding-window IP rate limiter.
 * Suitable for single-instance deployment; replace with a shared store
 * (e.g. Redis) before scaling horizontally across multiple server replicas.
 */
export function createRateLimiter({
  windowMs = 15 * 60 * 1000,
  max = 20,
  message = "Too many requests. Please try again later.",
  keyPrefix = "rl",
  skipInTest = true,
} = {}) {
  const hits = new Map();

  // Periodically prune expired keys so memory stays bounded.
  const cleanupTimer = setInterval(() => {
    const cutoff = Date.now() - windowMs;
    for (const [key, timestamps] of hits.entries()) {
      const fresh = timestamps.filter((ts) => ts > cutoff);
      if (fresh.length === 0) {
        hits.delete(key);
      } else {
        hits.set(key, fresh);
      }
    }
  }, Math.max(60_000, windowMs));
  cleanupTimer.unref?.();

  return (req, res, next) => {
    if (skipInTest && env.NODE_ENV === "test") {
      return next();
    }

    const now = Date.now();
    const cutoff = now - windowMs;
    const ip = req.ip || req.socket?.remoteAddress || "unknown";
    const key = `${keyPrefix}:${ip}`;

    const existing = hits.get(key) ?? [];
    const recent = existing.filter((ts) => ts > cutoff);

    if (recent.length >= max) {
      const oldestInWindow = recent[0];
      const retryAfterSeconds = Math.max(
        1,
        Math.ceil((oldestInWindow + windowMs - now) / 1000),
      );
      res.setHeader("Retry-After", String(retryAfterSeconds));
      return next(new AppError(429, message));
    }

    recent.push(now);
    hits.set(key, recent);
    return next();
  };
}
