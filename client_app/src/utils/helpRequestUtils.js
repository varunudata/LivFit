import { ROLES } from "./roleAccess.js";

/**
 * Both Donor and Recipient accounts can access Help & Support.
 */
export function canAccessHelpRequests(role) {
  return role === ROLES.DONOR || role === ROLES.RECIPIENT;
}

export function normalizeHelpMessage(msg) {
  const senderRole = msg?.senderRole ?? "RECIPIENT";
  const isStaff =
    msg?.sender === "staff" ||
    senderRole === "STAFF" ||
    senderRole === "ADMIN";

  return {
    id: msg?.id ?? "",
    senderId: msg?.senderId ?? null,
    senderRole,
    sender: isStaff ? "staff" : "user",
    senderName: msg?.senderName || (isStaff ? "Care team" : "You"),
    isStaff,
    body: msg?.body ?? msg?.text ?? "",
    createdAt: msg?.createdAt ?? "",
  };
}

export function normalizeHelpRequest(item) {
  const status = item?.status ?? "OPEN";
  const isResolved = status === "RESOLVED" || status === "CLOSED";
  const messages = Array.isArray(item?.messages)
    ? item.messages.map(normalizeHelpMessage)
    : [];

  return {
    id: item?.id ?? "",
    userId: item?.userId ?? null,
    userName: item?.userName ?? "Member",
    subject: item?.subject ?? item?.request ?? "",
    status,
    isResolved,
    priority: item?.priority ?? "MEDIUM",
    createdAt: item?.createdAt ?? "",
    updatedAt: item?.updatedAt ?? item?.createdAt ?? "",
    messages,
  };
}

export function upsertHelpRequest(list, incomingItem) {
  const normalized = normalizeHelpRequest(incomingItem);
  const existingList = Array.isArray(list) ? list : [];
  const filtered = existingList.filter((item) => item.id !== normalized.id);
  const next = [normalized, ...filtered];

  return next.sort((a, b) => {
    const timeA = a.updatedAt ? Date.parse(a.updatedAt) : 0;
    const timeB = b.updatedAt ? Date.parse(b.updatedAt) : 0;
    return (Number.isNaN(timeB) ? 0 : timeB) - (Number.isNaN(timeA) ? 0 : timeA);
  });
}

export function getStatusMeta(status) {
  switch (status) {
    case "RESOLVED":
      return {
        label: "RESOLVED",
        bgColor: "#ECFDF5",
        textColor: "#047857",
      };
    case "CLOSED":
      return {
        label: "CLOSED",
        bgColor: "#F1F5F9",
        textColor: "#475569",
      };
    case "IN_PROGRESS":
      return {
        label: "IN PROGRESS",
        bgColor: "#FEF3C7",
        textColor: "#92400E",
      };
    case "OPEN":
    default:
      return {
        label: "OPEN",
        bgColor: "#DBEAFE",
        textColor: "#1D4ED8",
      };
  }
}

export function getPriorityMeta(priority) {
  switch (priority) {
    case "URGENT":
      return {
        label: "URGENT",
        bgColor: "#FEE2E2",
        textColor: "#B91C1C",
      };
    case "HIGH":
      return {
        label: "HIGH",
        bgColor: "#FFEDD5",
        textColor: "#C2410C",
      };
    case "LOW":
      return {
        label: "LOW",
        bgColor: "#F1F5F9",
        textColor: "#475569",
      };
    case "MEDIUM":
    default:
      return {
        label: "MEDIUM",
        bgColor: "#EEF2FF",
        textColor: "#3730A3",
      };
  }
}

export function formatHelpTimestamp(isoString) {
  if (!isoString) return "";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "";
  try {
    return date.toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}
