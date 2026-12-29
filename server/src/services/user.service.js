import crypto from "node:crypto";
import { prisma } from "../lib/prisma.js";
import {
  assertCanAccessPatient,
  getAssignedPatientIdsIfScoped,
  PATIENT_ROLES,
} from "../utils/access.js";
import { AppError } from "../utils/appError.js";
import { appendActivityLog } from "../utils/audit.js";
import {
  addDaysUtc,
  getWeekRangeUtc,
  parseDateKeyUtc,
  toDateKey,
  toNumber,
} from "../utils/dates.js";
import { hashPassword } from "../utils/password.js";
import { formatSafeUser, SAFE_USER_SELECT } from "../utils/user.js";

async function buildPatientMetricsMap(userIds) {
  if (userIds.length === 0) {
    return new Map();
  }

  const today = parseDateKeyUtc();
  const thirtyDaysAgo = addDaysUtc(today, -29);
  const { start: weekStart, end: weekEnd } = getWeekRangeUtc(today);

  const [dietLogs, workoutSessions] = await Promise.all([
    prisma.dietLog.findMany({
      where: {
        userId: { in: userIds },
        loggedDate: { gte: thirtyDaysAgo, lte: today },
      },
      select: {
        userId: true,
        loggedDate: true,
      },
    }),
    prisma.workoutSession.findMany({
      where: {
        userId: { in: userIds },
        performedAt: { gte: weekStart, lte: addDaysUtc(weekEnd, 1) },
        completed: true,
      },
      select: {
        userId: true,
        performedAt: true,
      },
    }),
  ]);

  const dietDaysByUser = new Map();
  for (const log of dietLogs) {
    const set = dietDaysByUser.get(log.userId) ?? new Set();
    set.add(toDateKey(log.loggedDate));
    dietDaysByUser.set(log.userId, set);
  }

  const workoutsByUser = new Map();
  for (const ws of workoutSessions) {
    workoutsByUser.set(ws.userId, (workoutsByUser.get(ws.userId) ?? 0) + 1);
  }

  const metricsMap = new Map();
  for (const id of userIds) {
    const daysLogged = dietDaysByUser.get(id)?.size ?? 0;
    const workoutsDone = workoutsByUser.get(id) ?? 0;
    metricsMap.set(id, {
      daysLogged,
      dietLoggedPct: Math.min(100, Math.round((daysLogged / 30) * 100)),
      workoutsDone,
      workoutsGoal: 5,
    });
  }

  return metricsMap;
}

async function buildUserSummary(userId) {
  const today = parseDateKeyUtc();
  const thirtyDaysAgo = addDaysUtc(today, -29);
  const { start: weekStart, end: weekEnd } = getWeekRangeUtc(today);

  const [todayLogs, monthLogs, weekWorkouts, recentDiet, recentWorkout, recentHelp] =
    await Promise.all([
      prisma.dietLog.findMany({
        where: { userId, loggedDate: today },
        include: { items: true },
      }),
      prisma.dietLog.findMany({
        where: { userId, loggedDate: { gte: thirtyDaysAgo, lte: today } },
        select: { loggedDate: true },
      }),
      prisma.workoutSession.findMany({
        where: {
          userId,
          performedAt: { gte: weekStart, lte: addDaysUtc(weekEnd, 1) },
          completed: true,
        },
        select: { id: true },
      }),
      prisma.dietLog.findFirst({
        where: { userId },
        orderBy: { loggedDate: "desc" },
        select: { mealType: true, loggedDate: true },
      }),
      prisma.workoutSession.findFirst({
        where: { userId },
        orderBy: { performedAt: "desc" },
        select: { title: true, performedAt: true },
      }),
      prisma.helpRequest.findFirst({
        where: { userId },
        orderBy: { createdAt: "desc" },
        select: { subject: true, createdAt: true },
      }),
    ]);

  let caloriesToday = 0;
  let proteinToday = 0;
  for (const log of todayLogs) {
    for (const item of log.items) {
      caloriesToday += toNumber(item.calories);
      proteinToday += toNumber(item.proteinGrams);
    }
  }

  const daysLoggedSet = new Set(monthLogs.map((l) => toDateKey(l.loggedDate)));

  const latestActivity = [];
  if (recentDiet) {
    latestActivity.push({
      id: `act-diet-${toDateKey(recentDiet.loggedDate)}`,
      activity: `Logged ${recentDiet.mealType.toLowerCase().replace("_", " ")}`,
      when: toDateKey(recentDiet.loggedDate),
      sortAt: recentDiet.loggedDate.getTime(),
    });
  }
  if (recentWorkout) {
    latestActivity.push({
      id: `act-ws-${recentWorkout.performedAt.getTime()}`,
      activity: `Completed ${recentWorkout.title}`,
      when: toDateKey(recentWorkout.performedAt),
      sortAt: recentWorkout.performedAt.getTime(),
    });
  }
  if (recentHelp) {
    latestActivity.push({
      id: `act-hr-${recentHelp.createdAt.getTime()}`,
      activity: `Sent message: ${recentHelp.subject}`,
      when: toDateKey(recentHelp.createdAt),
      sortAt: recentHelp.createdAt.getTime(),
    });
  }
  latestActivity.sort((a, b) => b.sortAt - a.sortAt);

  return {
    caloriesToday: Math.round(caloriesToday),
    proteinToday: Math.round(proteinToday * 10) / 10,
    workoutsDone: weekWorkouts.length,
    workoutsGoal: 5,
    daysLogged: daysLoggedSet.size,
    latestActivity: latestActivity.map(({ sortAt: _sortAt, ...rest }) => rest),
  };
}

export async function getUserById(targetUserId, requester) {
  await assertCanAccessPatient(requester, targetUserId);

  const user = await prisma.user.findUnique({
    where: { id: targetUserId },
    select: SAFE_USER_SELECT,
  });

  if (!user) {
    throw new AppError(404, "User not found");
  }

  const safeUser = formatSafeUser(user);

  if (
    PATIENT_ROLES.includes(user.role) &&
    requester.role !== "DONOR" &&
    requester.role !== "RECIPIENT" &&
    typeof prisma.dietLog?.findMany === "function"
  ) {
    safeUser.summary = await buildUserSummary(user.id);
  }

  return safeUser;
}

export async function updateOwnProfile(userId, requesterRole, profileUpdates) {
  const profileData = {};

  if (profileUpdates.firstName !== undefined) {
    profileData.firstName = profileUpdates.firstName;
  }
  if (profileUpdates.lastName !== undefined) {
    profileData.lastName = profileUpdates.lastName;
  }
  if (profileUpdates.displayName !== undefined) {
    profileData.displayName = profileUpdates.displayName;
  }
  if (profileUpdates.phone !== undefined) {
    profileData.phone = profileUpdates.phone;
  }
  if (profileUpdates.preferredLanguage !== undefined) {
    profileData.preferredLanguage = profileUpdates.preferredLanguage;
  }
  if (profileUpdates.surgeryWeek !== undefined) {
    profileData.surgeryWeek = profileUpdates.surgeryWeek;
  }
  if (profileUpdates.dateOfBirth !== undefined) {
    profileData.dateOfBirth =
      profileUpdates.dateOfBirth === null
        ? null
        : new Date(`${profileUpdates.dateOfBirth}T00:00:00.000Z`);
  }

  // Ordinary profile update (never touches role or roleSelectedAt)
  if (profileUpdates.role === undefined) {
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data:
        Object.keys(profileData).length > 0
          ? { profile: { update: profileData } }
          : {},
      select: SAFE_USER_SELECT,
    });

    return formatSafeUser(updatedUser);
  }

  // One-time onboarding role selection (atomic, prevents race & partial updates)
  if (!PATIENT_ROLES.includes(requesterRole)) {
    throw new AppError(403, "Staff and Admin roles cannot be self-changed");
  }

  const updatedUser = await prisma.$transaction(async (tx) => {
    const claimed = await tx.user.updateMany({
      where: {
        id: userId,
        roleSelectedAt: null,
        role: { in: PATIENT_ROLES },
      },
      data: {
        role: profileUpdates.role,
        roleSelectedAt: new Date(),
      },
    });

    if (claimed.count === 0) {
      throw new AppError(
        403,
        "Account role cannot be changed after initial onboarding",
      );
    }

    if (Object.keys(profileData).length > 0) {
      await tx.user.update({
        where: { id: userId },
        data: { profile: { update: profileData } },
      });
    }

    return tx.user.findUnique({
      where: { id: userId },
      select: SAFE_USER_SELECT,
    });
  });

  return formatSafeUser(updatedUser);
}

export async function correctPatientRoleByAdmin(
  targetUserId,
  { role: newRole, reason },
  requester,
) {
  if (requester.role !== "ADMIN") {
    throw new AppError(403, "Only Admins can correct user roles");
  }

  const result = await prisma.$transaction(async (tx) => {
    const target = await tx.user.findUnique({
      where: { id: targetUserId },
      select: {
        id: true,
        email: true,
        role: true,
        roleSelectedAt: true,
        profile: {
          select: { displayName: true, firstName: true, lastName: true },
        },
      },
    });

    if (!target) {
      throw new AppError(404, "User not found");
    }

    if (!PATIENT_ROLES.includes(target.role)) {
      throw new AppError(
        400,
        "Only Donor and Recipient roles can be corrected through this endpoint",
      );
    }

    if (target.role === newRole) {
      throw new AppError(400, "User already has the requested role");
    }

    const updatedUser = await tx.user.update({
      where: { id: target.id },
      data: {
        role: newRole,
        roleSelectedAt: target.roleSelectedAt ?? new Date(),
      },
      select: SAFE_USER_SELECT,
    });

    const audit = await tx.roleChangeAudit.create({
      data: {
        adminId: requester.id,
        targetUserId: target.id,
        oldRole: target.role,
        newRole,
        reason: reason ?? null,
      },
    });

    const targetLabel =
      target.profile?.displayName ||
      `${target.profile?.firstName || ""} ${target.profile?.lastName || ""}`.trim() ||
      target.email;

    return {
      user: formatSafeUser(updatedUser),
      audit: {
        id: audit.id,
        adminId: audit.adminId,
        targetUserId: audit.targetUserId,
        oldRole: audit.oldRole,
        newRole: audit.newRole,
        reason: audit.reason ?? null,
        createdAt: audit.createdAt,
      },
      targetLabel,
    };
  });

  await appendActivityLog(
    requester.email,
    `Corrected role for ${result.targetLabel} from ${result.audit.oldRole} to ${result.audit.newRole}`,
    requester.id,
  );

  return {
    user: result.user,
    audit: result.audit,
  };
}

export async function updateUserByStaff(targetUserId, updates, requester) {
  await assertCanAccessPatient(requester, targetUserId);

  const profileData = {};
  const userData = {};

  if (updates.firstName !== undefined) profileData.firstName = updates.firstName;
  if (updates.lastName !== undefined) profileData.lastName = updates.lastName;
  if (updates.displayName !== undefined) profileData.displayName = updates.displayName;
  if (updates.phone !== undefined) profileData.phone = updates.phone;
  if (updates.surgeryWeek !== undefined) profileData.surgeryWeek = updates.surgeryWeek;
  if (updates.meldAtSetup !== undefined) {
    const existing = await prisma.user.findUnique({
      where: { id: targetUserId },
      select: { role: true },
    });
    if (existing?.role === "DONOR" && updates.meldAtSetup !== null) {
      throw new AppError(400, "MELD is only applicable to Recipient records");
    }
    profileData.meldAtSetup = updates.meldAtSetup;
  }
  if (updates.status !== undefined) {
    if (requester.role !== "ADMIN") {
      throw new AppError(403, "Only Admins can change account status");
    }
    userData.status = updates.status;
  }

  const updatedUser = await prisma.user.update({
    where: { id: targetUserId },
    data: {
      ...userData,
      ...(Object.keys(profileData).length > 0
        ? { profile: { update: profileData } }
        : {}),
    },
    select: SAFE_USER_SELECT,
  });

  await appendActivityLog(
    requester.email,
    `Updated profile for ${updatedUser.profile?.displayName || updatedUser.email}`,
    requester.id,
  );

  return formatSafeUser(updatedUser);
}

export async function listUsers(query, requester) {
  const { page, limit, role, status, search } = query;
  const where = {};

  if (status) {
    where.status = status;
  }

  if (requester.role === "STAFF") {
    if (role && !PATIENT_ROLES.includes(role)) {
      throw new AppError(403, "Staff can only list Donor and Recipient records");
    }
    where.role = role ?? { in: PATIENT_ROLES };

    const scopedIds = await getAssignedPatientIdsIfScoped(requester);
    if (scopedIds) {
      where.id = { in: scopedIds };
    }
  } else if (role) {
    where.role = role;
  }

  if (search) {
    where.OR = [
      { email: { contains: search, mode: "insensitive" } },
      { profile: { firstName: { contains: search, mode: "insensitive" } } },
      { profile: { lastName: { contains: search, mode: "insensitive" } } },
      { profile: { displayName: { contains: search, mode: "insensitive" } } },
    ];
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

  // Attach real diet/workout metrics only when querying real database with delegates
  let metricsMap = new Map();
  if (typeof prisma.dietLog?.findMany === "function" && typeof prisma.workoutSession?.findMany === "function") {
    const patientIds = users
      .filter((u) => PATIENT_ROLES.includes(u.role))
      .map((u) => u.id);
    metricsMap = await buildPatientMetricsMap(patientIds);
  }

  return {
    items: users.map((u) => {
      const formatted = formatSafeUser(u);
      const metrics = metricsMap.get(u.id);
      if (metrics) {
        formatted.metrics = metrics;
      }
      return formatted;
    }),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
}

export async function createStaffAccount(input, requester) {
  const existing = await prisma.user.findUnique({
    where: { email: input.email },
    select: { id: true },
  });

  if (existing) {
    throw new AppError(409, "An account with this email already exists");
  }

  const parts = input.fullName.trim().split(/\s+/);
  const firstName = parts[0] || input.fullName.trim();
  const lastName = parts.slice(1).join(" ") || "Staff";
  const tempPassword =
    input.temporaryPassword || `LivFit-${crypto.randomBytes(6).toString("hex")}9`;
  const passwordHash = await hashPassword(tempPassword);

  const created = await prisma.user.create({
    data: {
      email: input.email,
      passwordHash,
      role: input.role,
      status: "ACTIVE",
      roleSelectedAt: new Date(),
      profile: {
        create: {
          firstName,
          lastName,
          displayName: input.fullName.trim(),
        },
      },
      settings: { create: {} },
    },
    select: SAFE_USER_SELECT,
  });

  await appendActivityLog(
    requester.email,
    `Created ${input.role} account for ${input.fullName.trim()}`,
    requester.id,
  );

  return formatSafeUser(created);
}

export async function deactivateStaffAccount(targetUserId, requester) {
  if (targetUserId === requester.id) {
    throw new AppError(400, "You cannot deactivate your own account");
  }

  const target = await prisma.user.findUnique({
    where: { id: targetUserId },
    select: { id: true, role: true, email: true },
  });

  if (!target) {
    throw new AppError(404, "Staff account not found");
  }

  if (!["STAFF", "ADMIN"].includes(target.role)) {
    throw new AppError(400, "Target user is not a staff or admin account");
  }

  await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: targetUserId },
      data: { status: "INACTIVE" },
    });
    await tx.refreshToken.updateMany({
      where: { userId: targetUserId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  });

  await appendActivityLog(
    requester.email,
    `Deactivated staff account ${target.email}`,
    requester.id,
  );

  return { id: targetUserId, status: "INACTIVE" };
}
