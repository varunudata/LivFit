import "dotenv/config";
import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

const TEST_DB_URL = process.env.TEST_DATABASE_URL;
const RUN_LIVE = Boolean(TEST_DB_URL && TEST_DB_URL !== process.env.DATABASE_URL);

if (RUN_LIVE) {
  process.env.DATABASE_URL = TEST_DB_URL;
}
process.env.NODE_ENV = "test";
process.env.COOKIE_SECURE = "false";

const { default: app } = await import("../src/app.js");
const { setPrismaClient } = await import("../src/lib/prisma.js");
const { hashPassword } = await import("../src/utils/password.js");

let db;
let server;
let baseUrl;
const createdEmails = [];

async function api(path, { method = "GET", body, token } = {}) {
  const headers = { "x-client-platform": "mobile" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

describe(
  "One-time role selection & admin role-correction audit (isolated TEST_DATABASE_URL)",
  { skip: RUN_LIVE ? false : "TEST_DATABASE_URL required" },
  () => {
    before(async () => {
      db = new PrismaClient({
        adapter: new PrismaPg({ connectionString: TEST_DB_URL }),
      });
      await db.$connect();
      setPrismaClient(db);

      await new Promise((resolve) => {
        server = app.listen(0, "127.0.0.1", () => {
          baseUrl = `http://127.0.0.1:${server.address().port}`;
          resolve();
        });
      });
    });

    after(async () => {
      if (db) {
        if (createdEmails.length > 0) {
          await db.user
            .deleteMany({ where: { email: { in: createdEmails } } })
            .catch(() => {});
        }
        await db.$disconnect();
      }
      if (server) {
        await new Promise((resolve) => server.close(resolve));
      }
    });

    it("enforces all 10 one-time role selection, anti-bypass, concurrency, and admin audit rules", async () => {
      const testStartedAt = new Date();
      const ts = Date.now();
      const donorEmail = `rp-donor-${ts}@livfit.test`;
      const recipEmail = `rp-recip-${ts}@livfit.test`;
      const raceEmail = `rp-race-${ts}@livfit.test`;
      const staffEmail = `rp-staff-${ts}@livfit.test`;
      const adminEmail = `rp-admin-${ts}@livfit.test`;
      const createdStaffEmail = `rp-cstaff-${ts}@livfit.test`;
      createdEmails.push(
        donorEmail,
        recipEmail,
        raceEmail,
        staffEmail,
        adminEmail,
        createdStaffEmail,
      );

      const pwHash = await hashPassword("Password123");

      // Create pre-existing locked STAFF and ADMIN users
      const staff = await db.user.create({
        data: {
          email: staffEmail,
          passwordHash: pwHash,
          role: "STAFF",
          status: "ACTIVE",
          roleSelectedAt: new Date(),
          profile: { create: { firstName: "Staff", lastName: "User" } },
          settings: { create: {} },
        },
      });
      const admin = await db.user.create({
        data: {
          email: adminEmail,
          passwordHash: pwHash,
          role: "ADMIN",
          status: "ACTIVE",
          roleSelectedAt: new Date(),
          profile: { create: { firstName: "Admin", lastName: "User" } },
          settings: { create: {} },
        },
      });

      const staffToken = (
        await api("/api/auth/login", {
          method: "POST",
          body: { email: staffEmail, password: "Password123" },
        })
      ).data.data.accessToken;

      const adminToken = (
        await api("/api/auth/login", {
          method: "POST",
          body: { email: adminEmail, password: "Password123" },
        })
      ).data.data.accessToken;

      // 1. New registration sets roleSelectedAt = null and permits one-time selection
      const regDonor = await api("/api/auth/register", {
        method: "POST",
        body: {
          email: donorEmail,
          password: "Password123",
          firstName: "Donor",
          lastName: "One",
          role: "RECIPIENT",
        },
      });
      assert.equal(regDonor.status, 201);
      assert.equal(regDonor.data.data.user.roleSelectedAt, null);
      const donorId = regDonor.data.data.user.id;
      const donorToken = regDonor.data.data.accessToken;

      const initialSelect = await api("/api/users/me", {
        method: "PATCH",
        token: donorToken,
        body: { role: "DONOR" },
      });
      assert.equal(initialSelect.status, 200);
      assert.equal(initialSelect.data.data.user.role, "DONOR");
      assert.ok(initialSelect.data.data.user.roleSelectedAt);
      const lockedTimestamp = initialSelect.data.data.user.roleSelectedAt;

      // 2. Donor cannot change to Recipient after selection
      const donorSwitch = await api("/api/users/me", {
        method: "PATCH",
        token: donorToken,
        body: { role: "RECIPIENT" },
      });
      assert.equal(donorSwitch.status, 403);
      const donorDb = await db.user.findUnique({ where: { id: donorId } });
      assert.equal(donorDb.role, "DONOR");

      // 3. Recipient cannot change to Donor after selection
      const regRecip = await api("/api/auth/register", {
        method: "POST",
        body: {
          email: recipEmail,
          password: "Password123",
          firstName: "Recip",
          lastName: "One",
          role: "RECIPIENT",
        },
      });
      const recipId = regRecip.data.data.user.id;
      const recipToken = regRecip.data.data.accessToken;
      assert.equal(regRecip.data.data.user.roleSelectedAt, null);

      const recipSelect = await api("/api/users/me", {
        method: "PATCH",
        token: recipToken,
        body: { role: "RECIPIENT" },
      });
      assert.equal(recipSelect.status, 200);
      assert.ok(recipSelect.data.data.user.roleSelectedAt);

      const recipSwitch = await api("/api/users/me", {
        method: "PATCH",
        token: recipToken,
        body: { role: "DONOR" },
      });
      assert.equal(recipSwitch.status, 403);
      const recipDb = await db.user.findUnique({ where: { id: recipId } });
      assert.equal(recipDb.role, "RECIPIENT");

      // 4. Mixed profile + unauthorized role update rejected with ZERO partial update
      const mixedAttempt = await api("/api/users/me", {
        method: "PATCH",
        token: donorToken,
        body: { firstName: "ShouldNotSave", role: "RECIPIENT" },
      });
      assert.equal(mixedAttempt.status, 403);
      const donorAfterMixed = await db.user.findUnique({
        where: { id: donorId },
        include: { profile: true },
      });
      assert.equal(donorAfterMixed.role, "DONOR");
      assert.equal(donorAfterMixed.profile.firstName, "Donor");

      // 5. STAFF/ADMIN self-escalation remains blocked
      assert.equal(
        (
          await api("/api/users/me", {
            method: "PATCH",
            token: donorToken,
            body: { role: "STAFF" },
          })
        ).status,
        400,
      );
      assert.equal(
        (
          await api("/api/users/me", {
            method: "PATCH",
            token: donorToken,
            body: { role: "ADMIN" },
          })
        ).status,
        400,
      );
      assert.equal(
        (
          await api("/api/auth/register", {
            method: "POST",
            body: {
              email: `rp-esc-${ts}@livfit.test`,
              password: "Password123",
              firstName: "Esc",
              lastName: "User",
              role: "ADMIN",
            },
          })
        ).status,
        400,
      );
      assert.equal(
        (
          await api("/api/users/me", {
            method: "PATCH",
            token: staffToken,
            body: { role: "DONOR" },
          })
        ).status,
        403,
      );

      // 6. Ordinary profile updates succeed and preserve roleSelectedAt unchanged
      const ordinary = await api("/api/users/me", {
        method: "PATCH",
        token: donorToken,
        body: { firstName: "UpdatedDonor", phone: "+91 90000 00001", surgeryWeek: 4 },
      });
      assert.equal(ordinary.status, 200);
      assert.equal(ordinary.data.data.user.profile.firstName, "UpdatedDonor");
      assert.equal(ordinary.data.data.user.role, "DONOR");
      assert.equal(ordinary.data.data.user.roleSelectedAt, lockedTimestamp);

      // 7. Only ADMIN can correct patient roles via PATCH /api/users/:userId/role
      assert.equal(
        (
          await api(`/api/users/${donorId}/role`, {
            method: "PATCH",
            token: donorToken,
            body: { role: "RECIPIENT" },
          })
        ).status,
        403,
      );
      assert.equal(
        (
          await api(`/api/users/${donorId}/role`, {
            method: "PATCH",
            token: staffToken,
            body: { role: "RECIPIENT" },
          })
        ).status,
        403,
      );
      assert.equal(
        (
          await api(`/api/users/${donorId}/role`, {
            method: "PATCH",
            token: adminToken,
            body: { role: "ADMIN" },
          })
        ).status,
        400,
      );
      assert.equal(
        (
          await api(`/api/users/${staff.id}/role`, {
            method: "PATCH",
            token: adminToken,
            body: { role: "DONOR" },
          })
        ).status,
        400,
      );

      // Ordinary PATCH /api/users/:userId does NOT modify role
      const ordinaryStaffPatch = await api(`/api/users/${donorId}`, {
        method: "PATCH",
        token: adminToken,
        body: { phone: "+91 91111 11111", role: "RECIPIENT" },
      });
      assert.equal(ordinaryStaffPatch.status, 200);
      assert.equal(
        (await db.user.findUnique({ where: { id: donorId } })).role,
        "DONOR",
      );

      // 8. Admin correction succeeds and writes RoleChangeAudit record
      const adminFix = await api(`/api/users/${donorId}/role`, {
        method: "PATCH",
        token: adminToken,
        body: {
          role: "RECIPIENT",
          reason: "Patient registered as donor by mistake",
        },
      });
      assert.equal(adminFix.status, 200);
      assert.equal(adminFix.data.data.user.role, "RECIPIENT");
      assert.equal(adminFix.data.data.audit.oldRole, "DONOR");
      assert.equal(adminFix.data.data.audit.newRole, "RECIPIENT");
      assert.equal(adminFix.data.data.audit.adminId, admin.id);
      assert.equal(adminFix.data.data.audit.targetUserId, donorId);

      const dbAudits = await db.roleChangeAudit.findMany({
        where: { targetUserId: donorId },
      });
      assert.equal(dbAudits.length, 1);
      assert.equal(dbAudits[0].adminId, admin.id);
      assert.equal(dbAudits[0].oldRole, "DONOR");
      assert.equal(dbAudits[0].newRole, "RECIPIENT");
      assert.equal(
        dbAudits[0].reason,
        "Patient registered as donor by mistake",
      );
      assert.ok(dbAudits[0].createdAt instanceof Date);

      // 9. Concurrent role-selection requests cannot bypass the one-time lock
      const regRace = await api("/api/auth/register", {
        method: "POST",
        body: {
          email: raceEmail,
          password: "Password123",
          firstName: "Race",
          lastName: "Tester",
          role: "RECIPIENT",
        },
      });
      const raceToken = regRace.data.data.accessToken;
      const raceId = regRace.data.data.user.id;

      const [r1, r2] = await Promise.all([
        api("/api/users/me", {
          method: "PATCH",
          token: raceToken,
          body: { role: "DONOR" },
        }),
        api("/api/users/me", {
          method: "PATCH",
          token: raceToken,
          body: { role: "RECIPIENT" },
        }),
      ]);
      const statuses = [r1.status, r2.status].sort((a, b) => a - b);
      assert.deepEqual(statuses, [200, 403]);
      const raceDb = await db.user.findUnique({ where: { id: raceId } });
      assert.ok(raceDb.roleSelectedAt instanceof Date);

      // 10. Staff/Admin created via POST /api/users/staff have roleSelectedAt set at creation
      const createdStaff = await api("/api/users/staff", {
        method: "POST",
        token: adminToken,
        body: {
          fullName: "Locked Staff",
          email: createdStaffEmail,
          role: "STAFF",
        },
      });
      assert.equal(createdStaff.status, 201);
      assert.ok(createdStaff.data.data.user.roleSelectedAt);

      // Verify a backfilled/pre-existing patient account cannot self-change role
      const backfilledEmail = `rp-backfill-${ts}@livfit.test`;
      createdEmails.push(backfilledEmail);
      const backfilledCreatedAt = new Date("2026-01-01T00:00:00.000Z");
      await db.user.create({
        data: {
          email: backfilledEmail,
          passwordHash: pwHash,
          role: "DONOR",
          status: "ACTIVE",
          createdAt: backfilledCreatedAt,
          roleSelectedAt: backfilledCreatedAt,
          profile: { create: { firstName: "Legacy", lastName: "Donor" } },
          settings: { create: {} },
        },
      });
      const backfilledToken = (
        await api("/api/auth/login", {
          method: "POST",
          body: { email: backfilledEmail, password: "Password123" },
        })
      ).data.data.accessToken;
      assert.equal(
        (
          await api("/api/users/me", {
            method: "PATCH",
            token: backfilledToken,
            body: { role: "RECIPIENT" },
          })
        ).status,
        403,
      );

      // Verify all pre-existing accounts created before this test run are locked
      const unlockedPreExisting = await db.user.count({
        where: {
          roleSelectedAt: null,
          createdAt: { lt: testStartedAt },
        },
      });
      assert.equal(unlockedPreExisting, 0);
    });
  },
);
