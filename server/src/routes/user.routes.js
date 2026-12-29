import { Router } from "express";
import * as userController from "../controllers/user.controller.js";
import {
  authenticate,
  authorize,
  authorizeOwnerOrRoles,
} from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import {
  getUserByIdSchema,
  listUsersSchema,
  updateProfileSchema,
} from "../validators/user.validator.js";

const userRouter = Router();

userRouter.use(authenticate);

userRouter.get("/me", userController.getMe);
userRouter.patch("/me", validate(updateProfileSchema), userController.updateMe);
userRouter.get(
  "/",
  authorize("STAFF", "ADMIN"),
  validate(listUsersSchema),
  userController.listUsers,
);
userRouter.get(
  "/:userId",
  validate(getUserByIdSchema),
  authorizeOwnerOrRoles("userId", "STAFF", "ADMIN"),
  userController.getUserById,
);

export default userRouter;
