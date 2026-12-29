import * as userService from "../services/user.service.js";
import { sendSuccess } from "../utils/response.js";

export async function getMe(req, res) {
  const user = await userService.getUserById(req.user.id, req.user);
  sendSuccess(res, 200, { user });
}

export async function updateMe(req, res) {
  const user = await userService.updateOwnProfile(
    req.user.id,
    req.validated.body,
  );
  sendSuccess(res, 200, { user }, "Profile updated successfully");
}

export async function getUserById(req, res) {
  const user = await userService.getUserById(
    req.validated.params.userId,
    req.user,
  );
  sendSuccess(res, 200, { user });
}

export async function listUsers(req, res) {
  const result = await userService.listUsers(req.validated.query, req.user);
  sendSuccess(res, 200, result);
}
