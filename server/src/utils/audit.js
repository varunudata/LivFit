import crypto from "node:crypto";
import { prisma } from "../lib/prisma.js";

const MAX_ACTIVITY_ENTRIES = 50;

export async function appendActivityLog(actorName, action, updatedById = null) {
  try {
    const existing = await prisma.appSetting.findUnique({
      where: { key: "activity_log" },
      select: { value: true },
    });

    const current = Array.isArray(existing?.value) ? existing.value : [];
    const nextEntry = {
      id: `al-${crypto.randomUUID().slice(0, 8)}`,
      actor: actorName || "Staff",
      action,
      when: new Date().toISOString(),
    };
    const nextList = [nextEntry, ...current].slice(0, MAX_ACTIVITY_ENTRIES);

    await prisma.appSetting.upsert({
      where: { key: "activity_log" },
      update: {
        value: nextList,
        ...(updatedById ? { updatedById } : {}),
      },
      create: {
        key: "activity_log",
        value: nextList,
        description: "Recent staff and admin activity audit trail",
        updatedById,
      },
    });
  } catch {
    // Non-fatal audit logging failure should not break primary operation
  }
}
