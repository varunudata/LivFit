import { prisma } from "../lib/prisma.js";
import { getAssignedPatientIdsIfScoped, PATIENT_ROLES } from "../utils/access.js";
import { addDaysUtc, getWeekRangeUtc, parseDateKeyUtc } from "../utils/dates.js";

export async function getOverviewStats(requester) {
  const scopedIds = await getAssignedPatientIdsIfScoped(requester);
  const patientWhere = {
    role: { in: PATIENT_ROLES },
    status: "ACTIVE",
    ...(scopedIds ? { id: { in: scopedIds } } : {}),
  };

  const today = parseDateKeyUtc();
  const { start: weekStart, end: weekEnd } = getWeekRangeUtc(today);

  const [patients, openHelpRequests, unreadHelpCount, weekSessions] =
    await Promise.all([
      prisma.user.findMany({
        where: patientWhere,
        select: {
          id: true,
          role: true,
          email: true,
          profile: { select: { firstName: true, lastName: true, displayName: true } },
        },
      }),
      prisma.helpRequest.findMany({
        where: {
          status: { in: ["OPEN", "IN_PROGRESS"] },
          ...(scopedIds ? { userId: { in: scopedIds } } : {}),
        },
        select: {
          id: true,
          userId: true,
          subject: true,
          staffReadAt: true,
          user: {
            select: {
              email: true,
              profile: { select: { firstName: true, lastName: true, displayName: true } },
            },
          },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.helpRequest.count({
        where: {
          staffReadAt: null,
          ...(scopedIds ? { userId: { in: scopedIds } } : {}),
        },
      }),
      prisma.workoutSession.findMany({
        where: {
          performedAt: { gte: weekStart, lt: addDaysUtc(weekEnd, 1) },
          completed: true,
          ...(scopedIds ? { userId: { in: scopedIds } } : {}),
        },
        select: { userId: true },
      }),
    ]);

  const donors = patients.filter((p) => p.role === "DONOR").length;
  const recipients = patients.filter((p) => p.role === "RECIPIENT").length;

  const activeWorkoutUserIds = new Set(weekSessions.map((s) => s.userId));
  const needsAttention = [];

  for (const p of patients) {
    if (!activeWorkoutUserIds.has(p.id)) {
      const displayName =
        p.profile?.displayName ||
        `${p.profile?.firstName || ""} ${p.profile?.lastName || ""}`.trim() ||
        p.email;
      needsAttention.push({
        id: `attn-wo-${p.id}`,
        userId: p.id,
        userName: displayName,
        reason: "No workouts this week",
        actionLabel: "View",
        href: `/users/${p.id}`,
      });
    }
  }

  for (const req of openHelpRequests.slice(0, 5)) {
    const displayName =
      req.user?.profile?.displayName ||
      `${req.user?.profile?.firstName || ""} ${req.user?.profile?.lastName || ""}`.trim() ||
      req.user?.email;
    needsAttention.push({
      id: `attn-hr-${req.id}`,
      userId: req.userId,
      userName: displayName,
      reason: `Asked for help: ${req.subject}`,
      actionLabel: "Reply",
      href: `/messages?request=${req.id}&user=${req.userId}`,
    });
  }

  return {
    totalUsers: patients.length,
    donors,
    recipients,
    openHelpRequests: openHelpRequests.length,
    unreadMessages: unreadHelpCount,
    needsAttention,
  };
}
