import * as settingsService from "../services/settings.service.js";
import { sendSuccess } from "../utils/response.js";

export async function getSettings(req, res) {
  const data = await settingsService.getSettings(req.user);
  sendSuccess(res, 200, data);
}

export async function updateMySettings(req, res) {
  const mySettings = await settingsService.updateMySettings(
    req.user.id,
    req.validated.body,
  );
  sendSuccess(res, 200, { mySettings }, "Settings updated");
}

export async function updateTargets(req, res) {
  const dailyTargets = await settingsService.updateDefaultDailyTargets(
    req.validated.body,
    req.user,
  );
  sendSuccess(res, 200, { dailyTargets }, "Daily targets updated");
}
