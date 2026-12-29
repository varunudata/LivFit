import * as overviewService from "../services/overview.service.js";
import { sendSuccess } from "../utils/response.js";

export async function getOverview(req, res) {
  const data = await overviewService.getOverviewStats(req.user);
  sendSuccess(res, 200, data);
}
