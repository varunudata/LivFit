import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import { allowedOrigins, env } from "./config/env.js";
import { errorMiddleware } from "./middlewares/error.middleware.js";
import { notFoundMiddleware } from "./middlewares/notFound.middleware.js";
import apiRouter from "./routes/index.js";
import { AppError } from "./utils/appError.js";

const app = express();

app.disable("x-powered-by");
if (env.NODE_ENV === "production") {
  app.set("trust proxy", 1);
}

app.use(helmet());
app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  }),
);
if (env.NODE_ENV !== "test") {
  app.use(morgan(env.NODE_ENV === "production" ? "combined" : "dev"));
}
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

// Defense-in-depth CSRF guard: reject disallowed browser Origins on state-changing
// requests before route handlers execute. Native mobile clients omit Origin.
const STATE_CHANGING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);
app.use((req, _res, next) => {
  if (STATE_CHANGING_METHODS.has(req.method) && req.headers.origin) {
    if (!allowedOrigins.includes(req.headers.origin)) {
      return next(new AppError(403, "Origin not allowed"));
    }
  }
  return next();
});

app.use("/api", apiRouter);

app.use(notFoundMiddleware);
app.use(errorMiddleware);

export default app;
