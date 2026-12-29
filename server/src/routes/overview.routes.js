import { Router } from "express";
import * as overviewController from "../controllers/overview.controller.js";
import { authenticate, authorize } from "../middlewares/auth.middleware.js";

const overviewRouter = Router();

overviewRouter.get(
  "/",
  authenticate,
  authorize("STAFF", "ADMIN"),
  overviewController.getOverview,
);

export default overviewRouter;
