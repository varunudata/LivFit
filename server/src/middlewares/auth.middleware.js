import { prisma } from "../lib/prisma.js";
import { AppError } from "../utils/appError.js";
import { verifyAccessToken } from "../utils/tokens.js";
import { AUTH_USER_SELECT } from "../utils/user.js";

export async function authenticate(req, _res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return next(new AppError(401, "Authentication token is required"));
  }

  const token = authHeader.slice("Bearer ".length).trim();
  if (!token) {
    return next(new AppError(401, "Authentication token is required"));
  }

  let payload;
  try {
    payload = verifyAccessToken(token);
  } catch {
    return next(new AppError(401, "Invalid or expired authentication token"));
  }

  const user = await prisma.user.findUnique({
    where: { id: payload.sub },
    select: AUTH_USER_SELECT,
  });

  if (!user) {
    return next(new AppError(401, "Account no longer exists"));
  }

  if (user.status !== "ACTIVE") {
    return next(new AppError(403, "Account is not active"));
  }

  req.user = user;
  return next();
}

export function authorize(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError(401, "Authentication is required"));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(new AppError(403, "You do not have permission to perform this action"));
    }

    return next();
  };
}

export function authorizeOwnerOrRoles(paramKey = "userId", ...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError(401, "Authentication is required"));
    }

    const isOwner = req.user.id === req.params[paramKey];
    const hasRole = allowedRoles.includes(req.user.role);

    if (!isOwner && !hasRole) {
      return next(new AppError(403, "You do not have permission to access this resource"));
    }

    return next();
  };
}
