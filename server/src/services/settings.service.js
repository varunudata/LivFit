import { prisma } from "../lib/prisma.js";
import { AppError } from "../utils/appError.js";
import { appendActivityLog } from "../utils/audit.js";
import { formatSafeUser, SAFE_USER_SELECT } from "../utils/user.js";

const DEFAULT_TARGETS = {
  calories: 2200,
  protein: 90,
  carbs: 280,
  fat: 70,
  salt: 5,
  fluid: 2000,
};

export async function getSettings(requester) {
  const [userSetting, targetsSetting] = await Promise.all([
    prisma.userSetting.findUnique({ where: { userId: requester.id } }),
    prisma.appSetting.findUnique({ where: { key: "default_daily_targets" } }),
  ]);

  const result = {
    mySettings: userSetting
      ? {
          emailNotifications: userSetting.emailNotifications,
          pushNotifications: userSetting.pushNotifications,
          measurementSystem: userSetting.measurementSystem,
          timezone: userSetting.timezone,
          preferences: userSetting.preferences ?? null,
        }
      : {
          emailNotifications: true,
          pushNotifications: true,
          measurementSystem: "metric",
          timezone: "UTC",
          preferences: null,
        },
    dailyTargets: targetsSetting?.value ?? DEFAULT_TARGETS,
  };

  if (requester.role === "STAFF" || requester.role === "ADMIN") {
    const [activitySetting, staffList] = await Promise.all([
      prisma.appSetting.findUnique({ where: { key: "activity_log" } }),
      requester.role === "ADMIN"
        ? prisma.user.findMany({
            where: { role: { in: ["STAFF", "ADMIN"] } },
            select: SAFE_USER_SELECT,
            orderBy: { createdAt: "asc" },
          })
        : Promise.resolve([]),
    ]);

    result.activityLog = Array.isArray(activitySetting?.value)
      ? activitySetting.value
      : [];
    result.staffMembers = staffList.map(formatSafeUser);
  }

  return result;
}

export async function updateMySettings(requester, updates) {
  if (
    updates.preferences &&
    typeof updates.preferences === "object" &&
    Object.prototype.hasOwnProperty.call(updates.preferences, "savedMeldInputs") &&
    updates.preferences.savedMeldInputs !== null &&
    requester.role !== "RECIPIENT"
  ) {
    throw new AppError(403, "MELD inputs are only permitted for Recipient accounts");
  }

  const userId = requester.id;
  const existing = await prisma.userSetting.findUnique({
    where: { userId },
    select: { preferences: true },
  });

  const mergedPrefs =
    updates.preferences !== undefined
      ? {
          ...(existing?.preferences && typeof existing.preferences === "object"
            ? existing.preferences
            : {}),
          ...updates.preferences,
        }
      : undefined;

  const updated = await prisma.userSetting.upsert({
    where: { userId },
    update: {
      ...(updates.emailNotifications !== undefined
        ? { emailNotifications: updates.emailNotifications }
        : {}),
      ...(updates.pushNotifications !== undefined
        ? { pushNotifications: updates.pushNotifications }
        : {}),
      ...(updates.measurementSystem !== undefined
        ? { measurementSystem: updates.measurementSystem }
        : {}),
      ...(updates.timezone !== undefined ? { timezone: updates.timezone } : {}),
      ...(mergedPrefs !== undefined ? { preferences: mergedPrefs } : {}),
    },
    create: {
      userId,
      emailNotifications: updates.emailNotifications ?? true,
      pushNotifications: updates.pushNotifications ?? true,
      measurementSystem: updates.measurementSystem ?? "metric",
      timezone: updates.timezone ?? "UTC",
      preferences: mergedPrefs ?? null,
    },
  });

  return {
    emailNotifications: updated.emailNotifications,
    pushNotifications: updated.pushNotifications,
    measurementSystem: updated.measurementSystem,
    timezone: updated.timezone,
    preferences: updated.preferences ?? null,
  };
}

export async function updateDefaultDailyTargets(targets, requester) {
  const updated = await prisma.appSetting.upsert({
    where: { key: "default_daily_targets" },
    update: {
      value: targets,
      updatedById: requester.id,
    },
    create: {
      key: "default_daily_targets",
      value: targets,
      description: "Default daily nutrition targets used across LIVfit Care",
      updatedById: requester.id,
    },
  });

  await appendActivityLog(
    requester.email,
    "Updated default daily nutrition targets",
    requester.id,
  );

  return updated.value;
}
