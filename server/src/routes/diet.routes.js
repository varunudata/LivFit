import { Router } from "express";
import * as dietController from "../controllers/diet.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import {
  dietSummarySchema,
  listDietLogsSchema,
  putDietDaySchema,
} from "../validators/diet.validator.js";

const dietRouter = Router();

dietRouter.use(authenticate);

dietRouter.get("/logs", validate(listDietLogsSchema), dietController.listDietLogs);
dietRouter.put("/logs/:date", validate(putDietDaySchema), dietController.putDietDay);
dietRouter.get("/summary", validate(dietSummarySchema), dietController.getDietSummary);

export default dietRouter;
