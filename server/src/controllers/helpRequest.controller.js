import * as helpRequestService from "../services/helpRequest.service.js";
import { sendSuccess } from "../utils/response.js";

export async function listRequests(req, res) {
  const items = await helpRequestService.listHelpRequests(
    req.validated.query,
    req.user,
  );
  sendSuccess(res, 200, { items });
}

export async function createRequest(req, res) {
  const item = await helpRequestService.createHelpRequest(
    req.validated.body,
    req.user,
  );
  sendSuccess(res, 201, { item }, "Help request created");
}

export async function addMessage(req, res) {
  const item = await helpRequestService.addHelpRequestMessage(
    req.validated.params.requestId,
    req.validated.body.body,
    req.user,
  );
  sendSuccess(res, 201, { item }, "Reply sent");
}

export async function updateStatus(req, res) {
  const item = await helpRequestService.updateHelpRequestStatus(
    req.validated.params.requestId,
    req.validated.body.status,
    req.user,
  );
  sendSuccess(res, 200, { item }, "Status updated");
}

export async function markRead(req, res) {
  const item = await helpRequestService.markHelpRequestRead(
    req.validated.params.requestId,
    req.user,
  );
  sendSuccess(res, 200, { item });
}
