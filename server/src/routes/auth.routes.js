import { Router } from "express";
import * as authController from "../controllers/auth.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import {
  changePasswordSchema,
  loginSchema,
  registerSchema,
  registerStaffSchema,
} from "../validators/auth.validator.js";

const authRouter = Router();

authRouter.post("/register", validate(registerSchema), authController.register);
authRouter.post(
  "/register-staff",
  validate(registerStaffSchema),
  authController.registerStaff,
);
authRouter.post("/login", validate(loginSchema), authController.login);
authRouter.post("/refresh", authController.refresh);
authRouter.post("/logout", authController.logout);
authRouter.post("/logout-all", authenticate, authController.logoutAll);
authRouter.patch(
  "/password",
  authenticate,
  validate(changePasswordSchema),
  authController.changePassword,
);
authRouter.get("/me", authenticate, authController.getCurrentUser);

export default authRouter;
