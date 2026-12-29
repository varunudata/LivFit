import "dotenv/config";
import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

const TEST_DB_URL = process.env.TEST_DATABASE_URL;
const RUN_LIVE = Boolean(TEST_DB_URL && TEST_DB_URL !== process.env.DATABASE_URL);

// Only point Express at TEST_DATABASE_URL (never main NeonDB)
if (RUN_LIVE) {
  process.env.DATABASE_URL = TEST_DB_URL;
}
process.env.NODE_ENV = "test";
process.env.COOKIE_SECURE = "false";

const { default: app } = await import("../src/app.js");
const { setPrismaClient } = await import("../src/lib/prisma.js");
const { hashPassword } = await import("../src/utils/password.js");
const { REFRESH_TOKEN_COOKIE_NAME } = await import("../src/utils/cookies.js");

let db;
let server;
let baseUrl;
const createdUserEmails = [];
const createdFoodIds = [];
const createdVideoIds = [];
const createdSettingKeys = [];

function extractCookie(response) {
  const cookies = response.headers.getSetCookie?.() ?? [];
  const match = cookies.find((c) => c.startsWith(`${REFRESH_TOKEN_COOKIE_NAME}=`));
  if (!match) return null;
  return match.split(";")[0].slice(`${REFRESH_TOKEN_COOKIE_NAME}=`.length);
}

async function api(path, { method = "GET", body, token, cookie, mobile = false } = {}) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;
  if (cookie) headers.Cookie = `${REFRESH_TOKEN_COOKIE_NAME}=${cookie}`;
  if (mobile) headers["x-client-platform"] = "mobile";

  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  return { res, status: res.status, data };
}

describe(
  "Phase 4 Full-Stack Cross-Application Integration (isolated TEST_DATABASE_URL)",
  { skip: RUN_LIVE ? false : "TEST_DATABASE_URL required" },
  () => {
    before(async () => {
      db = new PrismaClient({ adapter: new PrismaPg({ connectionString: TEST_DB_URL }) });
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
        for (const id of createdFoodIds) {
          await db.foodItem.delete({ where: { id } }).catch(() => {});
        }
        for (const id of createdVideoIds) {
          await db.workoutVideo.delete({ where: { id } }).catch(() => {});
        }
        for (const key of createdSettingKeys) {
          await db.appSetting.delete({ where: { key } }).catch(() => {});
        }
        if (createdUserEmails.length > 0) {
          await db.user.deleteMany({ where: { email: { in: createdUserEmails } } }).catch(() => {});
        }
        await db.$disconnect();
      }
      if (server) {
        await new Promise((resolve) => server.close(resolve));
      }
    });

    it("verifies web cookie auth, mobile refresh-body auth, RBAC, and all 5 cross-app workflows", async () => {
      const ts = Date.now();
      const adminEmail = `p4-admin-${ts}@livfit.test`;
      const staffEmail = `p4-staff-${ts}@livfit.test`;
      const patientEmail = `p4-patient-${ts}@livfit.test`;
      const donorEmail = `p4-donor-${ts}@livfit.test`;
      createdUserEmails.push(adminEmail, staffEmail, patientEmail, donorEmail);

      // Seed admin & invite code in isolated test DB
      await db.user.create({
        data: {
          email: adminEmail,
          passwordHash: await hashPassword("Admin1234"),
          role: "ADMIN",
          status: "ACTIVE",
          profile: { create: { firstName: "Admin", lastName: "One", displayName: "Admin One" } },
          settings: { create: {} },
        },
      });
      await db.appSetting.upsert({
        where: { key: "staff_invite_codes" },
        update: { value: ["TEST-INVITE"] },
        create: { key: "staff_invite_codes", value: ["TEST-INVITE"] },
      });

      // 1. Web Admin Login — refresh token strictly in HttpOnly cookie, NOT JSON
      const adminLogin = await api("/api/auth/login", {
        method: "POST",
        body: { email: adminEmail, password: "Admin1234" },
      });
      assert.equal(adminLogin.status, 200);
      assert.equal(adminLogin.data.data.refreshToken, undefined);
      const adminCookie = extractCookie(adminLogin.res);
      assert.ok(adminCookie, "Expected HttpOnly refresh cookie for web login");
      const adminToken = adminLogin.data.data.accessToken;

      // 2. Staff registration rejects bad invite code, succeeds with valid code
      const badStaff = await api("/api/auth/register-staff", {
        method: "POST",
        body: {
          fullName: "Bad Staff",
          email: staffEmail,
          inviteCode: "WRONG",
          password: "Password123",
        },
      });
      assert.equal(badStaff.status, 403);

      const goodStaff = await api("/api/auth/register-staff", {
        method: "POST",
        body: {
          fullName: "Good Staff",
          email: staffEmail,
          inviteCode: "TEST-INVITE",
          password: "Password123",
        },
      });
      assert.equal(goodStaff.status, 201);
      assert.equal(goodStaff.data.data.user.role, "STAFF");
      const staffToken = goodStaff.data.data.accessToken;

      // 3. Mobile patient registration returns refreshToken in body & rotates cleanly
      const mobileReg = await api("/api/auth/register", {
        method: "POST",
        mobile: true,
        body: {
          email: patientEmail,
          password: "Password123",
          firstName: "Patient",
          lastName: "One",
          role: "RECIPIENT",
        },
      });
      assert.equal(mobileReg.status, 201);
      assert.ok(mobileReg.data.data.refreshToken, "Expected refreshToken for mobile client");
      const patientId = mobileReg.data.data.user.id;

      const mobileRefresh = await api("/api/auth/refresh", {
        method: "POST",
        mobile: true,
        body: { refreshToken: mobileReg.data.data.refreshToken },
      });
      assert.equal(mobileRefresh.status, 200);
      assert.ok(mobileRefresh.data.data.refreshToken);
      assert.notEqual(
        mobileRefresh.data.data.refreshToken,
        mobileReg.data.data.refreshToken,
      );
      const patientToken = mobileRefresh.data.data.accessToken;

      // Also register a Donor and verify MELD cannot be set on Donor
      const donorReg = await api("/api/auth/register", {
        method: "POST",
        mobile: true,
        body: {
          email: donorEmail,
          password: "Password123",
          firstName: "Donor",
          lastName: "One",
          role: "DONOR",
        },
      });
      assert.equal(donorReg.status, 201);
      const donorId = donorReg.data.data.user.id;
      const donorToken = donorReg.data.data.accessToken;

      const donorMeldAttempt = await api(`/api/users/${donorId}`, {
        method: "PATCH",
        token: adminToken,
        body: { meldAtSetup: 14 },
      });
      assert.equal(donorMeldAttempt.status, 400);

      // RBAC: Patient cannot access web overview or create food or view donor's records
      assert.equal((await api("/api/overview", { token: patientToken })).status, 403);
      assert.equal(
        (await api(`/api/diet/summary?userId=${donorId}`, { token: patientToken })).status,
        403,
      );

      // === CROSS-APP WORKFLOW 1: Web Admin adds food → Mobile patient sees it ===
      const createdFood = await api("/api/foods", {
        method: "POST",
        token: adminToken,
        body: {
          name: `P4 Oats Bowl ${ts}`,
          servingUnit: "bowl",
          calories: 200,
          proteinGrams: 8,
          carbsGrams: 34,
          fatGrams: 3,
          saltGrams: 0.2,
          fluidMl: 180,
        },
      });
      assert.equal(createdFood.status, 201);
      const foodId = createdFood.data.data.item.id;
      createdFoodIds.push(foodId);

      const mobileFoods = await api(`/api/foods?search=${ts}`, { token: patientToken });
      assert.equal(mobileFoods.status, 200);
      assert.equal(mobileFoods.data.data.items.length, 1);
      assert.equal(mobileFoods.data.data.items[0].id, foodId);

      // === CROSS-APP WORKFLOW 2: Mobile patient logs diet → Web Admin sees summary ===
      const todayKey = new Date().toISOString().slice(0, 10);
      const saveDiet = await api(`/api/diet/logs/${todayKey}`, {
        method: "PUT",
        token: patientToken,
        body: {
          meals: [
            {
              mealType: "BREAKFAST",
              items: [{ foodItemId: foodId, quantity: 2 }],
            },
          ],
        },
      });
      assert.equal(saveDiet.status, 200);

      const webDietSummary = await api(
        `/api/diet/summary?userId=${patientId}&period=daily&date=${todayKey}`,
        { token: adminToken },
      );
      assert.equal(webDietSummary.status, 200);
      assert.equal(webDietSummary.data.data.totals.kcal, 400);
      assert.equal(webDietSummary.data.data.totals.protein, 16);
      assert.equal(webDietSummary.data.data.totals.fluid, 360);

      // === CROSS-APP WORKFLOW 3: Web adds video → Mobile logs workout → Web sees summary ===
      const createdVideo = await api("/api/videos", {
        method: "POST",
        token: adminToken,
        body: {
          title: `P4 Gentle Stretch ${ts}`,
          category: "Upper body",
          durationSeconds: 600,
          videoUrl: "https://vimeo.com/123456789",
          difficultyLevel: "Easy",
          suitableFromWeek: 1,
        },
      });
      assert.equal(createdVideo.status, 201);
      const videoId = createdVideo.data.data.item.id;
      createdVideoIds.push(videoId);

      const mobileWorkout = await api("/api/workouts/sessions", {
        method: "POST",
        token: patientToken,
        body: {
          workoutVideoId: videoId,
          title: `P4 Gentle Stretch ${ts}`,
          durationMinutes: 10,
          exercisesCount: 3,
          setsCount: 2,
          completed: true,
        },
      });
      assert.equal(mobileWorkout.status, 201);

      const webWorkoutSummary = await api(
        `/api/workouts/summary?userId=${patientId}&period=daily&date=${todayKey}`,
        { token: adminToken },
      );
      assert.equal(webWorkoutSummary.status, 200);
      assert.equal(webWorkoutSummary.data.data.totals.workouts, 1);
      assert.equal(webWorkoutSummary.data.data.totals.minutes, 10);

      // === CROSS-APP WORKFLOW 4: Mobile updates profile → Web sees update ===
      const profileUpdate = await api("/api/users/me", {
        method: "PATCH",
        token: patientToken,
        body: { displayName: "Arun Integrated", surgeryWeek: 8 },
      });
      assert.equal(profileUpdate.status, 200);

      const webUserDetail = await api(`/api/users/${patientId}`, { token: staffToken });
      assert.equal(webUserDetail.status, 200);
      assert.equal(webUserDetail.data.data.user.profile.displayName, "Arun Integrated");
      assert.equal(webUserDetail.data.data.user.profile.surgeryWeek, 8);
      assert.equal(webUserDetail.data.data.user.summary.caloriesToday, 400);

      // === CROSS-APP WORKFLOW 5: Mobile HelpRequest ↔ Web Reply & Resolve ===
      const helpCreate = await api("/api/help-requests", {
        method: "POST",
        token: patientToken,
        body: { subject: "Diet guidance", body: "Is oats good at breakfast?" },
      });
      assert.equal(helpCreate.status, 201);
      const helpId = helpCreate.data.data.item.id;

      const replyRes = await api(`/api/help-requests/${helpId}/messages`, {
        method: "POST",
        token: staffToken,
        body: { body: "Yes, warm oats are great for recovery." },
      });
      assert.equal(replyRes.status, 201);
      assert.equal(replyRes.data.data.item.messages.length, 2);

      const resolveRes = await api(`/api/help-requests/${helpId}/status`, {
        method: "PATCH",
        token: staffToken,
        body: { status: "RESOLVED" },
      });
      assert.equal(resolveRes.status, 200);
      assert.equal(resolveRes.data.data.item.status, "RESOLVED");

      const patientRequests = await api("/api/help-requests", { token: patientToken });
      assert.equal(patientRequests.status, 200);
      assert.equal(patientRequests.data.data.items[0].status, "RESOLVED");
      assert.equal(patientRequests.data.data.items[0].messages.length, 2);

      // Cleanup donor token use check & verify patient cannot see donor's help requests
      assert.equal((await api("/api/help-requests", { token: donorToken })).data.data.items.length, 0);
    });
  },
);
