import * as workoutService from "../services/workout.service.js";
import { sendSuccess } from "../utils/response.js";

export async function listSessions(req, res) {
  const items = await workoutService.listWorkoutSessions(
    req.validated.query,
    req.user,
  );
  sendSuccess(res, 200, { items });
}

export async function createSession(req, res) {
  const item = await workoutService.createWorkoutSession(
    req.validated.body,
    req.user,
  );
  sendSuccess(res, 201, { item }, "Workout session logged");
}

export async function getSummary(req, res) {
  const data = await workoutService.getWorkoutSummary(
    req.validated.query,
    req.user,
  );
  sendSuccess(res, 200, data);
}
