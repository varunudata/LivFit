import { prisma } from "../lib/prisma.js";
import { assertCanAccessPatient } from "../utils/access.js";
import { AppError } from "../utils/appError.js";
import { toDateKey, toNumber } from "../utils/dates.js";

function formatEntry(entry) {
  return {
    id: entry.id,
    userId: entry.userId,
    metricType: entry.metricType,
    metricLabel: entry.metricLabel ?? "",
    title: entry.metricLabel ?? "",
    value: toNumber(entry.value, 1),
    unit: entry.unit ?? "",
    notes: entry.notes ?? "",
    body: entry.notes ?? "",
    recordedAt: entry.recordedAt.toISOString(),
    dateKey: toDateKey(entry.recordedAt),
  };
}

export async function listProgressEntries(query, requester) {
  const targetUserId = query.userId || requester.id;
  await assertCanAccessPatient(requester, targetUserId);

  const entries = await prisma.progressEntry.findMany({
    where: {
      userId: targetUserId,
      ...(query.metricType ? { metricType: query.metricType } : {}),
    },
    orderBy: { recordedAt: "desc" },
  });

  return entries.map(formatEntry);
}

export async function createProgressEntry(input, requester) {
  const entry = await prisma.progressEntry.create({
    data: {
      userId: requester.id,
      metricType: input.metricType ?? "CUSTOM",
      metricLabel: input.metricLabel,
      value: input.value ?? 1,
      unit: input.unit ?? "note",
      notes: input.notes ?? null,
      recordedAt: input.recordedAt ? new Date(input.recordedAt) : new Date(),
    },
  });

  return formatEntry(entry);
}

export async function deleteProgressEntry(entryId, requester) {
  const existing = await prisma.progressEntry.findUnique({
    where: { id: entryId },
  });

  if (!existing) {
    throw new AppError(404, "Progress entry not found");
  }

  if (existing.userId !== requester.id && requester.role !== "ADMIN") {
    throw new AppError(403, "You do not have permission to delete this entry");
  }

  await prisma.progressEntry.delete({ where: { id: entryId } });
  return { id: entryId };
}
