import { ZodError } from "zod";
import { env } from "../config/env.js";
import { AppError } from "../utils/appError.js";

function mapPrismaError(err) {
  if (!err || typeof err !== "object" || typeof err.code !== "string") {
    return null;
  }

  switch (err.code) {
    case "P2002":
      return new AppError(409, "A record with this unique value already exists");
    case "P2025":
      return new AppError(404, "Requested record was not found");
    case "P2003":
      return new AppError(400, "Invalid reference to a related record");
    case "P2020":
      return new AppError(400, "Numeric value is out of allowed range");
    default:
      return null;
  }
}

export function errorMiddleware(err, _req, res, _next) {
  let statusCode = 500;
  let message = "Internal server error";
  let errors = undefined;

  if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
    errors = err.errors;
  } else if (err instanceof ZodError) {
    statusCode = 400;
    message = "Validation failed";
    errors = err.flatten().fieldErrors;
  } else if (err?.type === "entity.parse.failed" || (err instanceof SyntaxError && err.status === 400)) {
    statusCode = 400;
    message = "Malformed JSON request body";
  } else {
    const prismaError = mapPrismaError(err);
    if (prismaError) {
      statusCode = prismaError.statusCode;
      message = prismaError.message;
    } else if (env.NODE_ENV !== "production" && err?.message) {
      message = err.message;
    }
  }

  if (statusCode >= 500 && env.NODE_ENV !== "test") {
    console.error(`[Error ${statusCode}]`, err?.name || "Error", env.NODE_ENV === "production" ? "" : err?.message);
  }

  const responseBody = { status: "error", message };
  if (errors !== undefined) {
    responseBody.errors = errors;
  }

  res.status(statusCode).json(responseBody);
}
