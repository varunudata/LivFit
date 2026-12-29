import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

const JWT_ISSUER = "livfit-api";
const JWT_AUDIENCE = "livfit-clients";
const JWT_ALGORITHM = "HS256";

export function signAccessToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      role: user.role,
      type: "access",
    },
    env.JWT_SECRET,
    {
      algorithm: JWT_ALGORITHM,
      expiresIn: env.JWT_ACCESS_EXPIRES_IN,
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
    },
  );
}

export function verifyAccessToken(token) {
  const payload = jwt.verify(token, env.JWT_SECRET, {
    algorithms: [JWT_ALGORITHM],
    issuer: JWT_ISSUER,
    audience: JWT_AUDIENCE,
  });

  if (payload.type !== "access" || typeof payload.sub !== "string") {
    throw new Error("Invalid access token payload");
  }

  return payload;
}

export function signRefreshToken(user, familyId = crypto.randomUUID()) {
  const jti = crypto.randomUUID();

  const token = jwt.sign(
    {
      sub: user.id,
      jti,
      familyId,
      type: "refresh",
    },
    env.JWT_REFRESH_SECRET,
    {
      algorithm: JWT_ALGORITHM,
      expiresIn: env.JWT_REFRESH_EXPIRES_IN,
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
    },
  );

  const decoded = jwt.decode(token);
  const expiresAt = new Date(decoded.exp * 1000);

  return { token, familyId, expiresAt };
}

export function verifyRefreshToken(token) {
  const payload = jwt.verify(token, env.JWT_REFRESH_SECRET, {
    algorithms: [JWT_ALGORITHM],
    issuer: JWT_ISSUER,
    audience: JWT_AUDIENCE,
  });

  if (
    payload.type !== "refresh" ||
    typeof payload.sub !== "string" ||
    typeof payload.familyId !== "string"
  ) {
    throw new Error("Invalid refresh token payload");
  }

  return payload;
}

export function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}
