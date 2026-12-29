import * as dietService from "../services/diet.service.js";
import { sendSuccess } from "../utils/response.js";

export async function listDietLogs(req, res) {
  const items = await dietService.listDietLogs(req.validated.query, req.user);
  sendSuccess(res, 200, { items });
}

export async function putDietDay(req, res) {
  const data = await dietService.replaceDietDay(
    req.validated.params.date,
    req.validated.body.meals,
    req.user,
  );
  sendSuccess(res, 200, data, "Diet log saved");
}

export async function getDietSummary(req, res) {
  const data = await dietService.getDietSummary(req.validated.query, req.user);
  sendSuccess(res, 200, data);
}
