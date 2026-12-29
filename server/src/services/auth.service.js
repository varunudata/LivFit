import { prisma } from "../lib/prisma.js";
import { AppError } from "../utils/appError.js";
import { appendActivityLog } from "../utils/audit.js";
import { hashPassword, verifyPassword } from "../utils/password.js";
import {
  hashToken,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from "../utils/tokens.js";
import { formatSafeUser, SAFE_USER_SELECT } from "../utils/user.js";

const INVALID_CREDENTIALS_MESSAGE = "Invalid email or password";
const INVALID_REFRESH_TOKEN_MESSAGE = "Invalid or expired refresh token";

async function issueSessionTokens(tx, user, meta = {}, familyId = undefined) {
  const accessToken = signAccessToken(user);
  const {
    token: refreshToken,
    familyId: tokenFamilyId,
    expiresAt: refreshTokenExpiresAt,
  } = signRefreshToken(user, familyId);

  const tokenHash = hashToken(refreshToken);

  await tx.refreshToken.create({
    data: {
      userId: user.id,
      tokenHash,
      familyId: tokenFamilyId,
      expiresAt: refreshTokenExpiresAt,
      userAgent: meta.userAgent ?? null,
      ipAddress: meta.ipAddress ?? null,
    },
  });

  return {
    accessToken,
    refreshToken,
    refreshTokenHash: tokenHash,
    refreshTokenExpiresAt,
  };
}

export async function registerUser(input, meta = {}) {
  const existingUser = await prisma.user.findUnique({
    where: { email: input.email },
    select: { id: true },
  });

  if (existingUser) {
    throw new AppError(409, "An account with this email already exists");
  }

  const passwordHash = await hashPassword(input.password);

  const result = await prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        email: input.email,
        passwordHash,
        role: input.role,
        status: "ACTIVE",
        roleSelectedAt: null,
        lastLoginAt: new Date(),
        profile: {
          create: {
            firstName: input.firstName,
            lastName: input.lastName,
            phone: input.phone ?? null,
          },
        },
        settings: {
          create: {},
        },
      },
      select: SAFE_USER_SELECT,
    });

    const tokens = await issueSessionTokens(tx, user, meta);

    return { user, tokens };
  });

  return {
    user: formatSafeUser(result.user),
    accessToken: result.tokens.accessToken,
    refreshToken: result.tokens.refreshToken,
    refreshTokenExpiresAt: result.tokens.refreshTokenExpiresAt,
  };
}

export async function loginUser(input, meta = {}) {
  const account = await prisma.user.findUnique({
    where: { email: input.email },
    select: {
      ...SAFE_USER_SELECT,
      passwordHash: true,
    },
  });

  if (!account) {
    throw new AppError(401, INVALID_CREDENTIALS_MESSAGE);
  }

  const passwordMatches = await verifyPassword(account.passwordHash, input.password);
  if (!passwordMatches) {
    throw new AppError(401, INVALID_CREDENTIALS_MESSAGE);
  }

  if (account.status !== "ACTIVE") {
    throw new AppError(403, "Account is not active");
  }

  const result = await prisma.$transaction(async (tx) => {
    const updatedUser = await tx.user.update({
      where: { id: account.id },
      data: { lastLoginAt: new Date() },
      select: SAFE_USER_SELECT,
    });

    const tokens = await issueSessionTokens(tx, updatedUser, meta);

    return { user: updatedUser, tokens };
  });

  return {
    user: formatSafeUser(result.user),
    accessToken: result.tokens.accessToken,
    refreshToken: result.tokens.refreshToken,
    refreshTokenExpiresAt: result.tokens.refreshTokenExpiresAt,
  };
}

export async function refreshSession(rawRefreshToken, meta = {}) {
  if (!rawRefreshToken) {
    throw new AppError(401, INVALID_REFRESH_TOKEN_MESSAGE);
  }

  let payload;
  try {
    payload = verifyRefreshToken(rawRefreshToken);
  } catch {
    throw new AppError(401, INVALID_REFRESH_TOKEN_MESSAGE);
  }

  const incomingHash = hashToken(rawRefreshToken);
  const storedToken = await prisma.refreshToken.findUnique({
    where: { tokenHash: incomingHash },
    include: {
      user: { select: SAFE_USER_SELECT },
    },
  });

  if (!storedToken || storedToken.userId !== payload.sub) {
    throw new AppError(401, INVALID_REFRESH_TOKEN_MESSAGE);
  }

  // Reuse detection: if an already-revoked token is presented again,
  // revoke the entire token family immediately to block replay attacks.
  if (storedToken.revokedAt) {
    await prisma.refreshToken.updateMany({
      where: { familyId: storedToken.familyId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    throw new AppError(401, INVALID_REFRESH_TOKEN_MESSAGE);
  }

  if (storedToken.expiresAt <= new Date()) {
    await prisma.refreshToken.update({
      where: { id: storedToken.id },
      data: { revokedAt: new Date() },
    });
    throw new AppError(401, INVALID_REFRESH_TOKEN_MESSAGE);
  }

  if (!storedToken.user || storedToken.user.status !== "ACTIVE") {
    throw new AppError(403, "Account is not active");
  }

  const tokens = await prisma.$transaction(async (tx) => {
    const issued = await issueSessionTokens(
      tx,
      storedToken.user,
      meta,
      storedToken.familyId,
    );

    await tx.refreshToken.update({
      where: { id: storedToken.id },
      data: {
        revokedAt: new Date(),
        replacedByTokenHash: issued.refreshTokenHash,
      },
    });

    return issued;
  });

  return {
    user: formatSafeUser(storedToken.user),
    accessToken: tokens.accessToken,
    refreshToken: tokens.refreshToken,
    refreshTokenExpiresAt: tokens.refreshTokenExpiresAt,
  };
}

export async function logoutSession(rawRefreshToken) {
  if (!rawRefreshToken) {
    return;
  }

  const tokenHash = hashToken(rawRefreshToken);

  await prisma.refreshToken.updateMany({
    where: { tokenHash, revokedAt: null },
    data: { revokedAt: new Date() },
  });
}

export async function logoutAllSessions(userId) {
  await prisma.refreshToken.updateMany({
    where: { userId, revokedAt: null },
    data: { revokedAt: new Date() },
  });
}

export async function registerStaffUser(input, meta = {}) {
  const inviteSetting = await prisma.appSetting.findUnique({
    where: { key: "staff_invite_codes" },
    select: { value: true },
  });

  const validCodes = Array.isArray(inviteSetting?.value)
    ? inviteSetting.value.map((c) => String(c).trim().toUpperCase())
    : [];

  if (!validCodes.includes(input.inviteCode.trim().toUpperCase())) {
    throw new AppError(403, "Invalid staff invite code");
  }

  const existingUser = await prisma.user.findUnique({
    where: { email: input.email },
    select: { id: true },
  });

  if (existingUser) {
    throw new AppError(409, "An account with this email already exists");
  }

  const parts = input.fullName.trim().split(/\s+/);
  const firstName = parts[0] || input.fullName.trim();
  const lastName = parts.slice(1).join(" ") || "Staff";

  const passwordHash = await hashPassword(input.password);

  const result = await prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        email: input.email,
        passwordHash,
        role: "STAFF",
        status: "ACTIVE",
        roleSelectedAt: new Date(),
        lastLoginAt: new Date(),
        profile: {
          create: {
            firstName,
            lastName,
            displayName: input.fullName.trim(),
          },
        },
        settings: {
          create: {},
        },
      },
      select: SAFE_USER_SELECT,
    });

    const tokens = await issueSessionTokens(tx, user, meta);
    return { user, tokens };
  });

  await appendActivityLog(
    input.fullName.trim(),
    "Registered staff account using invite code",
    result.user.id,
  );

  return {
    user: formatSafeUser(result.user),
    accessToken: result.tokens.accessToken,
    refreshToken: result.tokens.refreshToken,
    refreshTokenExpiresAt: result.tokens.refreshTokenExpiresAt,
  };
}

export async function changePassword(
  userId,
  { currentPassword, newPassword },
  currentRawRefreshToken = null,
) {
  const account = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, passwordHash: true, status: true },
  });

  if (!account) {
    throw new AppError(404, "Account not found");
  }

  const matches = await verifyPassword(account.passwordHash, currentPassword);
  if (!matches) {
    throw new AppError(401, "Current password is incorrect");
  }

  const passwordHash = await hashPassword(newPassword);
  const currentHash = currentRawRefreshToken
    ? hashToken(currentRawRefreshToken)
    : null;

  await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: userId },
      data: { passwordHash },
    });

    await tx.refreshToken.updateMany({
      where: {
        userId,
        revokedAt: null,
        ...(currentHash ? { tokenHash: { not: currentHash } } : {}),
      },
      data: { revokedAt: new Date() },
    });
  });

  return { updated: true };
}
