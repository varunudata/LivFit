import * as authService from "../services/auth.service.js";
import * as userService from "../services/user.service.js";
import {
  getClearRefreshTokenCookieOptions,
  getRefreshTokenCookieOptions,
  parseCookies,
  REFRESH_TOKEN_COOKIE_NAME,
} from "../utils/cookies.js";
import { sendSuccess } from "../utils/response.js";

function getRequestMetadata(req) {
  return {
    userAgent: req.headers["user-agent"] ?? null,
    ipAddress: req.ip ?? null,
  };
}

function isMobileClient(req) {
  return req.headers["x-client-platform"] === "mobile";
}

function getRefreshTokenFromRequest(req) {
  const cookies = parseCookies(req.headers.cookie);
  if (cookies[REFRESH_TOKEN_COOKIE_NAME]) {
    return cookies[REFRESH_TOKEN_COOKIE_NAME];
  }
  if (isMobileClient(req) && typeof req.body?.refreshToken === "string") {
    return req.body.refreshToken;
  }
  return null;
}

function buildAuthPayload(req, result) {
  const payload = {
    user: result.user,
    accessToken: result.accessToken,
  };
  // Web receives refresh tokens strictly in HttpOnly cookies.
  // Native mobile receives the refresh token in JSON to store in expo-secure-store.
  if (isMobileClient(req)) {
    payload.refreshToken = result.refreshToken;
  }
  return payload;
}

export async function register(req, res) {
  const result = await authService.registerUser(
    req.validated.body,
    getRequestMetadata(req),
  );

  res.cookie(
    REFRESH_TOKEN_COOKIE_NAME,
    result.refreshToken,
    getRefreshTokenCookieOptions(result.refreshTokenExpiresAt),
  );

  sendSuccess(
    res,
    201,
    buildAuthPayload(req, result),
    "Account registered successfully",
  );
}

export async function registerStaff(req, res) {
  const result = await authService.registerStaffUser(
    req.validated.body,
    getRequestMetadata(req),
  );

  res.cookie(
    REFRESH_TOKEN_COOKIE_NAME,
    result.refreshToken,
    getRefreshTokenCookieOptions(result.refreshTokenExpiresAt),
  );

  sendSuccess(
    res,
    201,
    buildAuthPayload(req, result),
    "Staff account registered successfully",
  );
}

export async function login(req, res) {
  const result = await authService.loginUser(
    req.validated.body,
    getRequestMetadata(req),
  );

  res.cookie(
    REFRESH_TOKEN_COOKIE_NAME,
    result.refreshToken,
    getRefreshTokenCookieOptions(result.refreshTokenExpiresAt),
  );

  sendSuccess(
    res,
    200,
    buildAuthPayload(req, result),
    "Login successful",
  );
}

export async function refresh(req, res) {
  const rawRefreshToken = getRefreshTokenFromRequest(req);

  try {
    const result = await authService.refreshSession(
      rawRefreshToken,
      getRequestMetadata(req),
    );

    res.cookie(
      REFRESH_TOKEN_COOKIE_NAME,
      result.refreshToken,
      getRefreshTokenCookieOptions(result.refreshTokenExpiresAt),
    );

    sendSuccess(res, 200, buildAuthPayload(req, result));
  } catch (err) {
    res.clearCookie(
      REFRESH_TOKEN_COOKIE_NAME,
      getClearRefreshTokenCookieOptions(),
    );
    throw err;
  }
}

export async function logout(req, res) {
  const rawRefreshToken = getRefreshTokenFromRequest(req);
  await authService.logoutSession(rawRefreshToken);

  res.clearCookie(
    REFRESH_TOKEN_COOKIE_NAME,
    getClearRefreshTokenCookieOptions(),
  );

  sendSuccess(res, 200, undefined, "Logged out successfully");
}

export async function logoutAll(req, res) {
  await authService.logoutAllSessions(req.user.id);

  res.clearCookie(
    REFRESH_TOKEN_COOKIE_NAME,
    getClearRefreshTokenCookieOptions(),
  );

  sendSuccess(res, 200, undefined, "Logged out of all sessions");
}

export async function changePassword(req, res) {
  const currentRawRefreshToken = getRefreshTokenFromRequest(req);
  await authService.changePassword(
    req.user.id,
    req.validated.body,
    currentRawRefreshToken,
  );
  sendSuccess(res, 200, undefined, "Password updated successfully");
}

export async function getCurrentUser(req, res) {
  const user = await userService.getUserById(req.user.id, req.user);
  sendSuccess(res, 200, { user });
}
