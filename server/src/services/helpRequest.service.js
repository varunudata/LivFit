import { prisma } from "../lib/prisma.js";
import { getAssignedPatientIdsIfScoped } from "../utils/access.js";
import { AppError } from "../utils/appError.js";
import { appendActivityLog } from "../utils/audit.js";

function formatPersonName(user) {
  if (!user) return "Member";
  return (
    user.profile?.displayName ||
    `${user.profile?.firstName || ""} ${user.profile?.lastName || ""}`.trim() ||
    user.email
  );
}

function formatRequest(reqRecord) {
  const messages = (reqRecord.messages || []).map((m) => ({
    id: m.id,
    senderId: m.senderId,
    senderRole: m.sender?.role ?? "RECIPIENT",
    sender:
      m.sender?.role === "STAFF" || m.sender?.role === "ADMIN" ? "staff" : "user",
    senderName: formatPersonName(m.sender),
    body: m.body,
    text: m.body,
    createdAt: m.createdAt.toISOString(),
  }));

  const lastMessage = messages[messages.length - 1];

  return {
    id: reqRecord.id,
    userId: reqRecord.userId,
    userName: formatPersonName(reqRecord.user),
    assignedToId: reqRecord.assignedToId ?? null,
    subject: reqRecord.subject,
    request: reqRecord.subject,
    status: reqRecord.status,
    priority: reqRecord.priority,
    unread: reqRecord.staffReadAt === null,
    staffReadAt: reqRecord.staffReadAt?.toISOString() ?? null,
    resolvedAt: reqRecord.resolvedAt?.toISOString() ?? null,
    preview: lastMessage
      ? `${lastMessage.sender === "staff" ? "You: " : ""}${lastMessage.body}`
      : reqRecord.subject,
    createdAt: reqRecord.createdAt.toISOString(),
    updatedAt: reqRecord.updatedAt.toISOString(),
    messages,
  };
}

const REQUEST_INCLUDE = {
  user: {
    select: {
      id: true,
      email: true,
      role: true,
      profile: { select: { firstName: true, lastName: true, displayName: true } },
    },
  },
  messages: {
    include: {
      sender: {
        select: {
          id: true,
          email: true,
          role: true,
          profile: { select: { firstName: true, lastName: true, displayName: true } },
        },
      },
    },
    orderBy: { createdAt: "asc" },
  },
};

export async function listHelpRequests(query, requester) {
  const where = {
    ...(query.status ? { status: query.status } : {}),
  };

  if (requester.role === "DONOR" || requester.role === "RECIPIENT") {
    where.userId = requester.id;
  } else if (requester.role === "STAFF") {
    const scopedIds = await getAssignedPatientIdsIfScoped(requester);
    if (scopedIds) {
      where.userId = { in: scopedIds };
    }
  }

  const records = await prisma.helpRequest.findMany({
    where,
    include: REQUEST_INCLUDE,
    orderBy: { updatedAt: "desc" },
  });

  return records.map(formatRequest);
}

export async function createHelpRequest(input, requester) {
  const created = await prisma.helpRequest.create({
    data: {
      userId: requester.id,
      subject: input.subject,
      priority: input.priority ?? "MEDIUM",
      status: "OPEN",
      messages: {
        create: {
          senderId: requester.id,
          body: input.body,
        },
      },
    },
    include: REQUEST_INCLUDE,
  });

  return formatRequest(created);
}

async function assertCanAccessHelpRequest(requestId, requester) {
  const record = await prisma.helpRequest.findUnique({
    where: { id: requestId },
    select: { id: true, userId: true, subject: true },
  });

  if (!record) {
    throw new AppError(404, "Help request not found");
  }

  const isPrivileged = requester.role === "STAFF" || requester.role === "ADMIN";
  if (!isPrivileged && record.userId !== requester.id) {
    throw new AppError(403, "You do not have permission to access this help request");
  }

  if (requester.role === "STAFF") {
    const scopedIds = await getAssignedPatientIdsIfScoped(requester);
    if (scopedIds && !scopedIds.includes(record.userId)) {
      throw new AppError(403, "You are not assigned to this user");
    }
  }

  return record;
}

export async function addHelpRequestMessage(requestId, bodyText, requester) {
  const existing = await assertCanAccessHelpRequest(requestId, requester);
  const isStaff = requester.role === "STAFF" || requester.role === "ADMIN";

  const updated = await prisma.$transaction(async (tx) => {
    await tx.helpRequestMessage.create({
      data: {
        helpRequestId: requestId,
        senderId: requester.id,
        body: bodyText,
      },
    });

    return tx.helpRequest.update({
      where: { id: requestId },
      data: {
        ...(isStaff ? { staffReadAt: new Date() } : { staffReadAt: null }),
      },
      include: REQUEST_INCLUDE,
    });
  });

  if (isStaff) {
    await appendActivityLog(
      requester.email,
      `Replied to help request "${existing.subject}"`,
      requester.id,
    );
  }

  return formatRequest(updated);
}

export async function updateHelpRequestStatus(requestId, status, requester) {
  const existing = await assertCanAccessHelpRequest(requestId, requester);

  const updated = await prisma.helpRequest.update({
    where: { id: requestId },
    data: {
      status,
      resolvedAt: status === "RESOLVED" || status === "CLOSED" ? new Date() : null,
      staffReadAt: new Date(),
    },
    include: REQUEST_INCLUDE,
  });

  await appendActivityLog(
    requester.email,
    `Marked help request "${existing.subject}" as ${status}`,
    requester.id,
  );

  return formatRequest(updated);
}

export async function markHelpRequestRead(requestId, requester) {
  await assertCanAccessHelpRequest(requestId, requester);

  const updated = await prisma.helpRequest.update({
    where: { id: requestId },
    data: { staffReadAt: new Date() },
    include: REQUEST_INCLUDE,
  });

  return formatRequest(updated);
}
