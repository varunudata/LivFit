import { Router } from "express";
import * as workoutController from "../controllers/workout.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import {
  createWorkoutSessionSchema,
  listWorkoutsSchema,
  workoutSummarySchema,
} from "../validators/workout.validator.js";

const workoutRouter = Router();

workoutRouter.use(authenticate);

workoutRouter.get(
  "/sessions",
  validate(listWorkoutsSchema),
  workoutController.listSessions,
);
workoutRouter.post(
  "/sessions",
  validate(createWorkoutSessionSchema),
  workoutController.createSession,
);
workoutRouter.get(
  "/summary",
  validate(workoutSummarySchema),
  workoutController.getSummary,
);

export default workoutRouter;
