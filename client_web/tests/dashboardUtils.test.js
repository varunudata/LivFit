import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  INITIAL_FOODS,
  INITIAL_HELP_REQUESTS,
  INITIAL_MESSAGES,
  INITIAL_USERS,
  INITIAL_VIDEOS,
} from "../src/data/mockCareData.js";
import {
  buildNeedsAttentionRows,
  computeOverviewStats,
  countOpenHelpRequests,
  countUnreadThreads,
  filterAndSortUsers,
  filterFoods,
  filterVideos,
  formatDurationLabel,
  formatUserSubtitle,
  resolveSelectedThreadId,
} from "../src/utils/dashboardUtils.js";

describe("Overview KPIs and Needs attention", () => {
  it("matches WEB04 initial KPI counts (5 users, 2 donors, 3 recipients, 2 open help requests)", () => {
    const stats = computeOverviewStats(INITIAL_USERS, INITIAL_HELP_REQUESTS);
    assert.deepEqual(stats, {
      totalUsers: 5,
      donors: 2,
      recipients: 3,
      openHelpRequests: 2,
    });
    assert.equal(countUnreadThreads(INITIAL_MESSAGES), 3);
    assert.equal(countOpenHelpRequests(INITIAL_HELP_REQUESTS), 2);
  });

  it("orders Needs attention rows with Ravi P then Arun K", () => {
    const rows = buildNeedsAttentionRows(INITIAL_USERS);
    assert.equal(rows.length, 2);
    assert.equal(rows[0].userName, "Ravi P");
    assert.equal(rows[0].actionLabel, "View");
    assert.equal(rows[1].userName, "Arun K");
    assert.equal(rows[1].actionLabel, "Reply");
  });
});

describe("Users filtering, sorting, and MELD subtitle guard", () => {
  it("filters All, Donors, and Recipients and searches by name", () => {
    assert.equal(
      filterAndSortUsers(INITIAL_USERS, { roleFilter: "All" }).length,
      5,
    );
    assert.equal(
      filterAndSortUsers(INITIAL_USERS, { roleFilter: "Donors" }).length,
      2,
    );
    assert.equal(
      filterAndSortUsers(INITIAL_USERS, { roleFilter: "Recipients" }).length,
      3,
    );
    const searchMatch = filterAndSortUsers(INITIAL_USERS, {
      roleFilter: "All",
      search: "meena",
    });
    assert.equal(searchMatch.length, 1);
    assert.equal(searchMatch[0].name, "Meena S");
  });

  it("sorts users numerically by dietLoggedPct descending", () => {
    const sorted = filterAndSortUsers(INITIAL_USERS, {
      sortKey: "dietLoggedPct",
      sortDir: "desc",
    });
    assert.equal(sorted[0].name, "Divya R");
    assert.equal(sorted[sorted.length - 1].name, "Ravi P");
  });

  it("shows MELD label strictly for Recipients, never for Donors", () => {
    const arun = INITIAL_USERS.find((u) => u.id === "arun-k");
    const meena = INITIAL_USERS.find((u) => u.id === "meena-s");
    assert.equal(
      formatUserSubtitle(arun),
      "Arun K, recipient, week 6, MELD 14 (at profile setup)",
    );
    assert.equal(formatUserSubtitle(meena), "Meena S, donor, week 3");
  });

  it("searches users by email when email is present", () => {
    const usersWithEmail = [
      { ...INITIAL_USERS[0], email: "first.patient@livfit.app" },
      { ...INITIAL_USERS[1], email: "second.donor@livfit.app" },
    ];
    const match = filterAndSortUsers(usersWithEmail, {
      roleFilter: "All",
      search: "second.donor",
    });
    assert.equal(match.length, 1);
    assert.equal(match[0].id, usersWithEmail[1].id);
  });
});

describe("Messages thread selection helper", () => {
  const sampleThreads = [
    { id: "req-1", userId: "u-1" },
    { id: "req-2", userId: "u-1" },
    { id: "req-3", userId: "u-2" },
  ];

  it("prioritizes manualId, then requestParam, then userParam, then first thread", () => {
    assert.equal(resolveSelectedThreadId([], { requestParam: "req-1" }), null);
    assert.equal(
      resolveSelectedThreadId(sampleThreads, {
        requestParam: "req-2",
        userParam: "u-1",
      }),
      "req-2",
    );
    assert.equal(
      resolveSelectedThreadId(sampleThreads, {
        requestParam: "req-2",
        userParam: "u-1",
        manualId: "req-3",
      }),
      "req-3",
    );
    assert.equal(
      resolveSelectedThreadId(sampleThreads, {
        requestParam: "req-missing",
        userParam: "u-2",
        manualId: "req-stale",
      }),
      "req-3",
    );
    assert.equal(resolveSelectedThreadId(sampleThreads, {}), "req-1");
  });
});

describe("Food and video library helpers", () => {
  it("filters foods by name or unit", () => {
    assert.equal(filterFoods(INITIAL_FOODS, "").length, 8);
    assert.equal(filterFoods(INITIAL_FOODS, "sambar").length, 1);
    assert.equal(filterFoods(INITIAL_FOODS, "bowl").length, 4);
  });

  it("filters videos and formats duration labels", () => {
    assert.equal(filterVideos(INITIAL_VIDEOS, { search: "goblet" }).length, 1);
    assert.equal(
      filterVideos(INITIAL_VIDEOS, { category: "Upper body" }).length,
      2,
    );
    assert.equal(formatDurationLabel("08:00"), "8 min");
    assert.equal(formatDurationLabel("15:00"), "15 min");
  });
});
