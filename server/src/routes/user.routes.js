import { Router } from "express";
import * as userController from "../controllers/user.controller.js";
import {
  authenticate,
  authorize,
  authorizeOwnerOrRoles,
} from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import {
  correctUserRoleSchema,
  createStaffSchema,
  getUserByIdSchema,
  listUsersSchema,
  updateProfileSchema,
  updateUserByStaffSchema,
} from "../validators/user.validator.js";

const userRouter = Router();

userRouter.use(authenticate);

userRouter.get("/me", userController.getMe);
userRouter.patch("/me", validate(updateProfileSchema), userController.updateMe);
userRouter.post(
  "/staff",
  authorize("ADMIN"),
  validate(createStaffSchema),
  userController.createStaff,
);
userRouter.delete(
  "/staff/:userId",
  authorize("ADMIN"),
  validate(getUserByIdSchema),
  userController.removeStaff,
);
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
userRouter.patch(
  "/:userId/role",
  authorize("ADMIN"),
  validate(correctUserRoleSchema),
  userController.correctUserRole,
);
userRouter.patch(
  "/:userId",
  authorize("STAFF", "ADMIN"),
  validate(updateUserByStaffSchema),
  userController.updateUserById,
);

export default userRouter;
