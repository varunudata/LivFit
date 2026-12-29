import { Router } from "express";
import * as settingsController from "../controllers/settings.controller.js";
import { authenticate, authorize } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import {
  updateMySettingsSchema,
  updateTargetsSchema,
} from "../validators/settings.validator.js";

const settingsRouter = Router();

settingsRouter.use(authenticate);

settingsRouter.get("/", settingsController.getSettings);
settingsRouter.patch(
  "/me",
  validate(updateMySettingsSchema),
  settingsController.updateMySettings,
);
settingsRouter.patch(
  "/targets",
  authorize("STAFF", "ADMIN"),
  validate(updateTargetsSchema),
  settingsController.updateTargets,
);

export default settingsRouter;
