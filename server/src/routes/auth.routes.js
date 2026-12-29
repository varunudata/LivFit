import { Router } from "express";
import * as authController from "../controllers/auth.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { createRateLimiter } from "../middlewares/rateLimit.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import {
  changePasswordSchema,
  loginSchema,
  registerSchema,
  registerStaffSchema,
} from "../validators/auth.validator.js";

const authRouter = Router();

const authStrictLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 20,
  keyPrefix: "auth-strict",
  message: "Too many authentication attempts. Please wait a few minutes and try again.",
});

const authRefreshLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 60,
  keyPrefix: "auth-refresh",
  message: "Too many session refresh requests. Please try again shortly.",
});

authRouter.post(
  "/register",
  authStrictLimiter,
  validate(registerSchema),
  authController.register,
);
authRouter.post(
  "/register-staff",
  authStrictLimiter,
  validate(registerStaffSchema),
  authController.registerStaff,
);
authRouter.post(
  "/login",
  authStrictLimiter,
  validate(loginSchema),
  authController.login,
);
authRouter.post("/refresh", authRefreshLimiter, authController.refresh);
authRouter.post("/logout", authController.logout);
authRouter.post("/logout-all", authenticate, authController.logoutAll);
authRouter.patch(
  "/password",
  authenticate,
  authStrictLimiter,
  validate(changePasswordSchema),
  authController.changePassword,
);
authRouter.get("/me", authenticate, authController.getCurrentUser);

export default authRouter;
