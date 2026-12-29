import { Router } from "express";
import * as progressController from "../controllers/progress.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import {
  createProgressSchema,
  deleteProgressSchema,
  listProgressSchema,
} from "../validators/progress.validator.js";

const progressRouter = Router();

progressRouter.use(authenticate);

progressRouter.get("/", validate(listProgressSchema), progressController.listEntries);
progressRouter.post("/", validate(createProgressSchema), progressController.createEntry);
progressRouter.delete(
  "/:entryId",
  validate(deleteProgressSchema),
  progressController.deleteEntry,
);

export default progressRouter;
