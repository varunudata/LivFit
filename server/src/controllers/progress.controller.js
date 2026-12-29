import * as progressService from "../services/progress.service.js";
import { sendSuccess } from "../utils/response.js";

export async function listEntries(req, res) {
  const items = await progressService.listProgressEntries(
    req.validated.query,
    req.user,
  );
  sendSuccess(res, 200, { items });
}

export async function createEntry(req, res) {
  const item = await progressService.createProgressEntry(
    req.validated.body,
    req.user,
  );
  sendSuccess(res, 201, { item }, "Entry saved");
}

export async function deleteEntry(req, res) {
  const result = await progressService.deleteProgressEntry(
    req.validated.params.entryId,
    req.user,
  );
  sendSuccess(res, 200, result, "Entry deleted");
}
