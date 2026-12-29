import * as userService from "../services/user.service.js";
import { sendSuccess } from "../utils/response.js";

export async function getMe(req, res) {
  const user = await userService.getUserById(req.user.id, req.user);
  sendSuccess(res, 200, { user });
}

export async function updateMe(req, res) {
  const user = await userService.updateOwnProfile(
    req.user.id,
    req.user.role,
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

export async function updateUserById(req, res) {
  const user = await userService.updateUserByStaff(
    req.validated.params.userId,
    req.validated.body,
    req.user,
  );
  sendSuccess(res, 200, { user }, "User updated successfully");
}

export async function correctUserRole(req, res) {
  const result = await userService.correctPatientRoleByAdmin(
    req.validated.params.userId,
    req.validated.body,
    req.user,
  );
  sendSuccess(res, 200, result, "User role corrected successfully");
}

export async function listUsers(req, res) {
  const result = await userService.listUsers(req.validated.query, req.user);
  sendSuccess(res, 200, result);
}

export async function createStaff(req, res) {
  const user = await userService.createStaffAccount(req.validated.body, req.user);
  sendSuccess(res, 201, { user }, "Staff account created");
}

export async function removeStaff(req, res) {
  const result = await userService.deactivateStaffAccount(
    req.validated.params.userId,
    req.user,
  );
  sendSuccess(res, 200, result, "Staff account deactivated");
}
