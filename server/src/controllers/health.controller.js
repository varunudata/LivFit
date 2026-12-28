import { env } from "../config/env.js";

export function getHealth(_req, res) {
  res.status(200).json({
    status: "ok",
    service: "livfit-server",
    environment: env.NODE_ENV,
    timestamp: new Date().toISOString(),
  });
}
