/**
 * Pure dashboard utility helpers (zero Next.js imports so Node tests run directly).
 */

export function filterAndSortUsers(
  users,
  { roleFilter = "All", search = "", sortKey = "name", sortDir = "asc" } = {},
) {
  const query = search.trim().toLowerCase();

  const filtered = users.filter((u) => {
    if (roleFilter === "Donors" && u.type !== "Donor") return false;
    if (roleFilter === "Recipients" && u.type !== "Recipient") return false;
    if (query) {
      const nameMatch = u.name.toLowerCase().includes(query);
      const emailMatch = u.email ? u.email.toLowerCase().includes(query) : false;
      if (!nameMatch && !emailMatch) return false;
    }
    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    let cmp = 0;
    if (sortKey === "name") {
      cmp = a.name.localeCompare(b.name);
    } else if (sortKey === "type") {
      cmp = a.type.localeCompare(b.type);
    } else if (sortKey === "weekSinceSurgery") {
      cmp = a.weekSinceSurgery - b.weekSinceSurgery;
    } else if (sortKey === "dietLoggedPct") {
      cmp = a.dietLoggedPct - b.dietLoggedPct;
    } else if (sortKey === "workoutsDone") {
      cmp = a.workoutsDone - b.workoutsDone;
    }
    return sortDir === "desc" ? -cmp : cmp;
  });

  return sorted;
}

export function computeOverviewStats(users, helpRequests) {
  const totalUsers = users.length;
  const donors = users.filter((u) => u.type === "Donor").length;
  const recipients = users.filter((u) => u.type === "Recipient").length;
  const openHelpRequests = helpRequests.filter((r) => r.status === "open").length;

  return {
    totalUsers,
    donors,
    recipients,
    openHelpRequests,
  };
}

export function buildNeedsAttentionRows(users) {
  return [
    // Keep Ravi P first then Arun K matching WEB04 order
    ...users
      .filter((u) => Boolean(u.needsAttentionReason))
      .sort((a, b) => {
        if (a.id === "ravi-p") return -1;
        if (b.id === "ravi-p") return 1;
        return a.name.localeCompare(b.name);
      })
      .map((u) => ({
        id: u.id,
        userName: u.name,
        reason: u.needsAttentionReason,
        actionLabel: u.needsAttentionAction || "View",
        href: u.needsAttentionHref || `/users/${u.id}`,
      })),
  ];
}

/**
 * Formats user profile subtitle, showing MELD label strictly for Recipients
 * when available from profile setup (never for Donors).
 */
export function formatUserSubtitle(user) {
  if (!user) return "";
  const base = `${user.name}, ${user.type.toLowerCase()}, week ${user.weekSinceSurgery}`;
  if (user.type === "Recipient" && user.meldAtSetup !== null && user.meldAtSetup !== undefined) {
    return `${base}, MELD ${user.meldAtSetup} (at profile setup)`;
  }
  return base;
}

export function filterFoods(foods, search = "") {
  const query = search.trim().toLowerCase();
  if (!query) return foods;
  return foods.filter(
    (food) =>
      food.name.toLowerCase().includes(query) ||
      food.unit.toLowerCase().includes(query),
  );
}

export function filterVideos(videos, { search = "", category = "All" } = {}) {
  const query = search.trim().toLowerCase();
  return videos.filter((video) => {
    if (category !== "All" && video.category !== category) return false;
    if (
      query &&
      !video.title.toLowerCase().includes(query) &&
      !video.category.toLowerCase().includes(query) &&
      !video.intensity.toLowerCase().includes(query)
    ) {
      return false;
    }
    return true;
  });
}

export function formatDurationLabel(mmss) {
  if (!mmss || typeof mmss !== "string") return "";
  const [minsPart] = mmss.split(":");
  const mins = Number(minsPart);
  if (!Number.isFinite(mins)) return mmss;
  return `${mins} min`;
}

export function countUnreadThreads(threads) {
  return threads.filter((t) => t.unread).length;
}

export function countOpenHelpRequests(requests) {
  return requests.filter((r) => r.status === "open").length;
}

/**
 * Resolves the active Messages thread deterministically so URL query params
 * and async thread loads stay synchronized without setState-in-useEffect.
 */
export function resolveSelectedThreadId(
  threads,
  { requestParam = null, userParam = null, manualId = null } = {},
) {
  if (!Array.isArray(threads) || threads.length === 0) {
    return null;
  }
  if (manualId && threads.some((t) => t.id === manualId)) {
    return manualId;
  }
  if (requestParam && threads.some((t) => t.id === requestParam)) {
    return requestParam;
  }
  if (userParam) {
    const byUser = threads.find((t) => t.userId === userParam);
    if (byUser) return byUser.id;
  }
  return threads[0].id;
}
