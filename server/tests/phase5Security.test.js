import "dotenv/config";
import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import express from "express";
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
const { createRateLimiter } = await import("../src/middlewares/rateLimit.middleware.js");
const { hashPassword } = await import("../src/utils/password.js");

describe("Rate limiting middleware (unit)", () => {
  it("allows requests within window and blocks excess with 429 + Retry-After", async () => {
    const miniApp = express();
    miniApp.use(
      "/limited",
      createRateLimiter({
        windowMs: 60_000,
        max: 2,
        keyPrefix: "unit-rl",
        skipInTest: false,
      }),
    );
    miniApp.get("/limited", (_req, res) => res.json({ ok: true }));
    miniApp.use((err, _req, res, _next) => {
      res.status(err.statusCode || 500).json({ message: err.message });
    });

    const miniServer = await new Promise((resolve) => {
      const s = miniApp.listen(0, "127.0.0.1", () => resolve(s));
    });
    try {
      const url = `http://127.0.0.1:${miniServer.address().port}/limited`;
      assert.equal((await fetch(url)).status, 200);
      assert.equal((await fetch(url)).status, 200);
      const blocked = await fetch(url);
      assert.equal(blocked.status, 429);
      assert.ok(Number(blocked.headers.get("retry-after")) >= 1);
    } finally {
      await new Promise((resolve) => miniServer.close(resolve));
    }
  });
});

let db;
let server;
let baseUrl;
const createdEmails = [];
const createdFoodIds = [];

async function api(path, { method = "GET", body, token, origin } = {}) {
  const headers = { "x-client-platform": "mobile" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;
  if (origin) headers.Origin = origin;

  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

describe(
  "Phase 5 Security Hardening & Cross-App Verification (isolated TEST_DATABASE_URL)",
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
        if (createdFoodIds.length > 0) {
          await db.foodItem
            .deleteMany({ where: { id: { in: createdFoodIds } } })
            .catch(() => {});
        }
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

    it("enforces food CRUD sync/soft-delete, staff assignment IDOR, MELD guard, strict dates, Origin CSRF, and password session revocation", async () => {
      const ts = Date.now();
      const adminEmail = `p5-admin-${ts}@livfit.test`;
      const staffAEmail = `p5-staffa-${ts}@livfit.test`;
      const patientAEmail = `p5-pata-${ts}@livfit.test`;
      const patientBEmail = `p5-patb-${ts}@livfit.test`;
      const donorEmail = `p5-donor-${ts}@livfit.test`;
      createdEmails.push(
        adminEmail,
        staffAEmail,
        patientAEmail,
        patientBEmail,
        donorEmail,
      );

      const pwHash = await hashPassword("Password123");

      const [admin, staffA, patientA, patientB, donor] = await Promise.all([
        db.user.create({
          data: {
            email: adminEmail,
            passwordHash: pwHash,
            role: "ADMIN",
            status: "ACTIVE",
            roleSelectedAt: new Date(),
            profile: { create: { firstName: "Admin", lastName: "P5" } },
            settings: { create: {} },
          },
        }),
        db.user.create({
          data: {
            email: staffAEmail,
            passwordHash: pwHash,
            role: "STAFF",
            status: "ACTIVE",
            roleSelectedAt: new Date(),
            profile: { create: { firstName: "Staff", lastName: "A" } },
            settings: { create: {} },
          },
        }),
        db.user.create({
          data: {
            email: patientAEmail,
            passwordHash: pwHash,
            role: "RECIPIENT",
            status: "ACTIVE",
            roleSelectedAt: new Date(),
            profile: { create: { firstName: "Patient", lastName: "A" } },
            settings: { create: {} },
          },
        }),
        db.user.create({
          data: {
            email: patientBEmail,
            passwordHash: pwHash,
            role: "RECIPIENT",
            status: "ACTIVE",
            roleSelectedAt: new Date(),
            profile: { create: { firstName: "Patient", lastName: "B" } },
            settings: { create: {} },
          },
        }),
        db.user.create({
          data: {
            email: donorEmail,
            passwordHash: pwHash,
            role: "DONOR",
            status: "ACTIVE",
            roleSelectedAt: new Date(),
            profile: { create: { firstName: "Donor", lastName: "P5" } },
            settings: { create: {} },
          },
        }),
      ]);

      // Scope Staff A strictly to Patient A (Patient B is unassigned)
      await db.careAssignment.create({
        data: { staffId: staffA.id, patientId: patientA.id, isActive: true },
      });

      const login = async (email, password = "Password123") =>
        (
          await api("/api/auth/login", {
            method: "POST",
            body: { email, password },
          })
        ).data.data;

      const adminAuth = await login(adminEmail);
      const staffAAuth = await login(staffAEmail);
      const patientAAuth = await login(patientAEmail);
      const patientBAuth = await login(patientBEmail);
      const donorAuth = await login(donorEmail);

      // 1. Workflow A — Full Food CRUD (update + hard delete + soft delete)
      const foodUnused = await api("/api/foods", {
        method: "POST",
        token: adminAuth.accessToken,
        body: {
          name: `P5 Temp Unused ${ts}`,
          servingUnit: "cup",
          calories: 100,
          proteinGrams: 5,
          carbsGrams: 15,
          fatGrams: 2,
        },
      });
      assert.equal(foodUnused.status, 201);
      const unusedId = foodUnused.data.data.item.id;
      createdFoodIds.push(unusedId);

      const foodUpdated = await api(`/api/foods/${unusedId}`, {
        method: "PATCH",
        token: adminAuth.accessToken,
        body: { calories: 145 },
      });
      assert.equal(foodUpdated.status, 200);
      assert.equal(foodUpdated.data.data.item.kcal, 145);

      const mobileSawUpdate = await api(`/api/foods?search=${ts}`, {
        token: patientAAuth.accessToken,
      });
      assert.equal(mobileSawUpdate.data.data.items[0].kcal, 145);

      const hardDel = await api(`/api/foods/${unusedId}`, {
        method: "DELETE",
        token: adminAuth.accessToken,
      });
      assert.equal(hardDel.status, 200);
      assert.equal(hardDel.data.data.softDeleted, false);

      // Soft delete when referenced by a diet log
      const foodUsed = await api("/api/foods", {
        method: "POST",
        token: adminAuth.accessToken,
        body: {
          name: `P5 Temp Used ${ts}`,
          servingUnit: "bowl",
          calories: 220,
          proteinGrams: 9,
          carbsGrams: 30,
          fatGrams: 6,
        },
      });
      const usedId = foodUsed.data.data.item.id;
      createdFoodIds.push(usedId);

      const todayKey = new Date().toISOString().slice(0, 10);
      assert.equal(
        (
          await api(`/api/diet/logs/${todayKey}`, {
            method: "PUT",
            token: patientAAuth.accessToken,
            body: {
              meals: [
                { mealType: "LUNCH", items: [{ foodItemId: usedId, quantity: 1 }] },
              ],
            },
          })
        ).status,
        200,
      );

      const softDel = await api(`/api/foods/${usedId}`, {
        method: "DELETE",
        token: adminAuth.accessToken,
      });
      assert.equal(softDel.status, 200);
      assert.equal(softDel.data.data.softDeleted, true);

      const mobileAfterSoftDel = await api(`/api/foods?search=${ts}`, {
        token: patientAAuth.accessToken,
      });
      assert.equal(mobileAfterSoftDel.data.data.items.length, 0);

      // 2. Workflow F — Staff CareAssignment IDOR enforcement
      const patientBHelp = await api("/api/help-requests", {
        method: "POST",
        token: patientBAuth.accessToken,
        body: { subject: "Private question", body: "Only assigned staff should see" },
      });
      assert.equal(patientBHelp.status, 201);
      const patientBHelpId = patientBHelp.data.data.item.id;

      // Staff A CAN access assigned Patient A
      assert.equal(
        (await api(`/api/users/${patientA.id}`, { token: staffAAuth.accessToken })).status,
        200,
      );
      assert.equal(
        (
          await api(`/api/diet/summary?userId=${patientA.id}&period=daily&date=${todayKey}`, {
            token: staffAAuth.accessToken,
          })
        ).status,
        200,
      );

      // Staff A CANNOT access unassigned Patient B across ANY endpoint
      const blockedChecks = [
        api(`/api/users/${patientB.id}`, { token: staffAAuth.accessToken }),
        api(`/api/users/${patientB.id}`, {
          method: "PATCH",
          token: staffAAuth.accessToken,
          body: { phone: "000" },
        }),
        api(`/api/diet/logs?userId=${patientB.id}`, { token: staffAAuth.accessToken }),
        api(`/api/diet/summary?userId=${patientB.id}&period=daily&date=${todayKey}`, {
          token: staffAAuth.accessToken,
        }),
        api(`/api/workouts/sessions?userId=${patientB.id}`, {
          token: staffAAuth.accessToken,
        }),
        api(`/api/workouts/summary?userId=${patientB.id}&period=daily&date=${todayKey}`, {
          token: staffAAuth.accessToken,
        }),
        api(`/api/progress?userId=${patientB.id}`, { token: staffAAuth.accessToken }),
        api(`/api/help-requests/${patientBHelpId}/messages`, {
          method: "POST",
          token: staffAAuth.accessToken,
          body: { body: "Should be blocked" },
        }),
      ];
      for (const promise of blockedChecks) {
        assert.equal((await promise).status, 403);
      }

      // 3. Donor cannot persist savedMeldInputs via PATCH /api/settings/me
      assert.equal(
        (
          await api("/api/settings/me", {
            method: "PATCH",
            token: donorAuth.accessToken,
            body: {
              preferences: {
                savedMeldInputs: { inr: "1.2", bilirubin: "1.0", creatinine: "1.0", sodium: "138" },
              },
            },
          })
        ).status,
        403,
      );
      assert.equal(
        (
          await api("/api/settings/me", {
            method: "PATCH",
            token: patientAAuth.accessToken,
            body: {
              preferences: {
                savedMeldInputs: { inr: "1.2", bilirubin: "1.0", creatinine: "1.0", sodium: "138" },
              },
            },
          })
        ).status,
        200,
      );

      // 4. Invalid calendar dates rejected with 400
      assert.equal(
        (
          await api("/api/diet/logs/2026-02-31", {
            method: "PUT",
            token: patientAAuth.accessToken,
            body: { meals: [] },
          })
        ).status,
        400,
      );
      assert.equal(
        (
          await api("/api/diet/summary?period=daily&date=2026-13-01", {
            token: patientAAuth.accessToken,
          })
        ).status,
        400,
      );
      assert.equal(
        (
          await api("/api/workouts/summary?period=daily&date=2026-02-29", {
            token: patientAAuth.accessToken,
          })
        ).status,
        400,
      );
      assert.equal(
        (
          await api("/api/users/me", {
            method: "PATCH",
            token: patientAAuth.accessToken,
            body: { dateOfBirth: "2026-02-31" },
          })
        ).status,
        400,
      );

      // 5. Unsafe thumbnailUrl scheme & oversized bounds rejected
      assert.equal(
        (
          await api("/api/videos", {
            method: "POST",
            token: adminAuth.accessToken,
            body: {
              title: "Unsafe Thumbnail Test",
              category: "Upper body",
              durationSeconds: 300,
              videoUrl: "https://vimeo.com/123456",
              thumbnailUrl: "javascript:alert(1)",
              difficultyLevel: "Easy",
            },
          })
        ).status,
        400,
      );
      assert.equal(
        (
          await api(`/api/diet/logs/${todayKey}`, {
            method: "PUT",
            token: patientAAuth.accessToken,
            body: {
              meals: Array.from({ length: 11 }, () => ({
                mealType: "SNACK",
                items: [],
              })),
            },
          })
        ).status,
        400,
      );

      // 6. Cross-origin Origin CSRF guard
      assert.equal(
        (
          await api("/api/auth/refresh", {
            method: "POST",
            origin: "https://evil.example",
            body: { refreshToken: patientAAuth.refreshToken },
          })
        ).status,
        403,
      );
      assert.equal(
        (
          await api("/api/auth/refresh", {
            method: "POST",
            origin: "http://localhost:3000",
            body: { refreshToken: patientAAuth.refreshToken },
          })
        ).status,
        200,
      );

      // 7. Password change revokes OTHER active sessions
      const session1 = await login(donorEmail);
      const session2 = await login(donorEmail);

      const pwChange = await api("/api/auth/password", {
        method: "PATCH",
        token: session1.accessToken,
        body: {
          currentPassword: "Password123",
          newPassword: "NewPassword456",
          refreshToken: session1.refreshToken,
        },
      });
      assert.equal(pwChange.status, 200);

      // Other device's refresh token must be revoked
      assert.equal(
        (
          await api("/api/auth/refresh", {
            method: "POST",
            body: { refreshToken: session2.refreshToken },
          })
        ).status,
        401,
      );
      // Current session refresh token still rotates cleanly
      assert.equal(
        (
          await api("/api/auth/refresh", {
            method: "POST",
            body: { refreshToken: session1.refreshToken },
          })
        ).status,
        200,
      );
      // New password works, old password rejected
      assert.equal(
        (
          await api("/api/auth/login", {
            method: "POST",
            body: { email: donorEmail, password: "Password123" },
          })
        ).status,
        401,
      );
      assert.equal(
        (
          await api("/api/auth/login", {
            method: "POST",
            body: { email: donorEmail, password: "NewPassword456" },
          })
        ).status,
        200,
      );
    });
  },
);
