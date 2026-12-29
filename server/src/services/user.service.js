import { prisma } from "../lib/prisma.js";
import { AppError } from "../utils/appError.js";
import { formatSafeUser, SAFE_USER_SELECT } from "../utils/user.js";

const PATIENT_ROLES = ["DONOR", "RECIPIENT"];

export async function getUserById(targetUserId, requester) {
  const isSelf = requester.id === targetUserId;
  const isPrivileged = requester.role === "ADMIN" || requester.role === "STAFF";

  if (!isSelf && !isPrivileged) {
    throw new AppError(403, "You do not have permission to access this resource");
  }

  const user = await prisma.user.findUnique({
    where: { id: targetUserId },
    select: SAFE_USER_SELECT,
  });

  if (!user) {
    throw new AppError(404, "User not found");
  }

  // Staff can access their own record and Donor/Recipient records,
  // but cannot access other Staff or Admin accounts.
  if (
    !isSelf &&
    requester.role === "STAFF" &&
    !PATIENT_ROLES.includes(user.role)
  ) {
    throw new AppError(403, "Staff can only access Donor and Recipient records");
  }

  return formatSafeUser(user);
}

export async function updateOwnProfile(userId, profileUpdates) {
  const data = {};

  if (profileUpdates.firstName !== undefined) {
    data.firstName = profileUpdates.firstName;
  }
  if (profileUpdates.lastName !== undefined) {
    data.lastName = profileUpdates.lastName;
  }
  if (profileUpdates.displayName !== undefined) {
    data.displayName = profileUpdates.displayName;
  }
  if (profileUpdates.phone !== undefined) {
    data.phone = profileUpdates.phone;
  }
  if (profileUpdates.preferredLanguage !== undefined) {
    data.preferredLanguage = profileUpdates.preferredLanguage;
  }
  if (profileUpdates.dateOfBirth !== undefined) {
    data.dateOfBirth =
      profileUpdates.dateOfBirth === null
        ? null
        : new Date(`${profileUpdates.dateOfBirth}T00:00:00.000Z`);
  }

  const updatedUser = await prisma.user.update({
    where: { id: userId },
    data: {
      profile: {
        update: data,
      },
    },
    select: SAFE_USER_SELECT,
  });

  return formatSafeUser(updatedUser);
}

export async function listUsers(query, requester) {
  const { page, limit, role, status } = query;
  const where = {};

  if (status) {
    where.status = status;
  }

  if (requester.role === "STAFF") {
    if (role && !PATIENT_ROLES.includes(role)) {
      throw new AppError(403, "Staff can only list Donor and Recipient records");
    }
    where.role = role ?? { in: PATIENT_ROLES };
  } else if (role) {
    where.role = role;
  }

  const skip = (page - 1) * limit;

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      select: SAFE_USER_SELECT,
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.user.count({ where }),
  ]);

  return {
    items: users.map(formatSafeUser),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
}
