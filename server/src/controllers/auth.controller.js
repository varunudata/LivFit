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

function getRefreshTokenFromRequest(req) {
  const cookies = parseCookies(req.headers.cookie);
  return cookies[REFRESH_TOKEN_COOKIE_NAME] ?? null;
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
    {
      user: result.user,
      accessToken: result.accessToken,
    },
    "Account registered successfully",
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
    {
      user: result.user,
      accessToken: result.accessToken,
    },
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

    sendSuccess(res, 200, {
      user: result.user,
      accessToken: result.accessToken,
    });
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

export async function getCurrentUser(req, res) {
  const user = await userService.getUserById(req.user.id, req.user);
  sendSuccess(res, 200, { user });
}
