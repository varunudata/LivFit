import assert from "node:assert/strict";
import { after, before, beforeEach, describe, it } from "node:test";
import { createMockPrisma } from "./helpers/mockPrisma.js";

// Ensure deterministic test env before importing app modules
process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test-access-secret-key-at-least-32-chars";
process.env.JWT_REFRESH_SECRET = "test-refresh-secret-key-different-32-chars";
process.env.JWT_ACCESS_EXPIRES_IN = "15m";
process.env.JWT_REFRESH_EXPIRES_IN = "7d";
process.env.DATABASE_URL = "postgresql://test:test@localhost:5432/livfit_test";
process.env.CORS_ORIGIN = "http://localhost:3000";
process.env.COOKIE_SECURE = "false";

const { default: app } = await import("../src/app.js");
const { setPrismaClient } = await import("../src/lib/prisma.js");
const { hashPassword } = await import("../src/utils/password.js");
const { hashToken } = await import("../src/utils/tokens.js");
const { REFRESH_TOKEN_COOKIE_NAME } = await import("../src/utils/cookies.js");

const mockPrisma = createMockPrisma();
let server;
let baseUrl;

function extractRefreshCookie(response) {
  const setCookies = response.headers.getSetCookie?.() ?? [];
  const match = setCookies.find((c) => c.startsWith(`${REFRESH_TOKEN_COOKIE_NAME}=`));
  if (!match) {
    return null;
  }
  const value = match.split(";")[0].slice(`${REFRESH_TOKEN_COOKIE_NAME}=`.length);
  return { rawHeader: match, value };
}

async function request(path, options = {}) {
  const { method = "GET", body, token, cookie, rawBody } = options;
  const headers = {};

  if (body !== undefined || rawBody !== undefined) {
    headers["Content-Type"] = "application/json";
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  if (cookie) {
    headers.Cookie = `${REFRESH_TOKEN_COOKIE_NAME}=${cookie}`;
  }

  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: rawBody !== undefined ? rawBody : body !== undefined ? JSON.stringify(body) : undefined,
  });

  const data = await response.json();
  return { response, status: response.status, data };
}

before(async () => {
  setPrismaClient(mockPrisma);
  await new Promise((resolve) => {
    server = app.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

beforeEach(() => {
  mockPrisma.reset();
});

describe("Health & error handling", () => {
  it("GET /api/health returns 200 with expected liveness payload", async () => {
    const { response, status, data } = await request("/api/health");

    assert.equal(status, 200);
    assert.equal(data.status, "ok");
    assert.equal(data.service, "livfit-server");
    assert.ok(data.timestamp);
    assert.ok(response.headers.get("x-content-type-options") === "nosniff");
  });

  it("returns 404 for unknown endpoints", async () => {
    const { status, data } = await request("/api/does-not-exist");

    assert.equal(status, 404);
    assert.equal(data.status, "error");
  });

  it("returns 400 for malformed JSON body", async () => {
    const { status, data } = await request("/api/auth/login", {
      method: "POST",
      rawBody: "{ invalid json",
    });

    assert.equal(status, 400);
    assert.equal(data.status, "error");
    assert.equal(data.message, "Malformed JSON request body");
  });
});

describe("Authentication flow", () => {
  it("registers a DONOR user safely without exposing passwordHash or refreshToken", async () => {
    const { response, status, data } = await request("/api/auth/register", {
      method: "POST",
      body: {
        email: "  Donor@Example.com ",
        password: "Password123",
        firstName: "Asha",
        lastName: "Rao",
        role: "DONOR",
        phone: "+919876543210",
      },
    });

    assert.equal(status, 201);
    assert.equal(data.status, "success");
    assert.ok(data.data.accessToken);
    assert.equal("refreshToken" in data.data, false);
    assert.equal("passwordHash" in data.data.user, false);
    assert.equal(data.data.user.email, "donor@example.com");
    assert.equal(data.data.user.role, "DONOR");
    assert.equal(data.data.user.profile.firstName, "Asha");
    assert.equal(data.data.user.settings.measurementSystem, "metric");

    const cookie = extractRefreshCookie(response);
    assert.ok(cookie && cookie.value);
    assert.match(cookie.rawHeader, /HttpOnly/i);
    assert.match(cookie.rawHeader, /Path=\/api\/auth/i);
    assert.match(cookie.rawHeader, /SameSite=Lax/i);

    const storedUser = mockPrisma._state.users.get(data.data.user.id);
    assert.ok(storedUser.passwordHash.startsWith("$argon2id$"));
    assert.notEqual(storedUser.passwordHash, "Password123");

    const storedTokens = Array.from(mockPrisma._state.refreshTokens.values());
    assert.equal(storedTokens.length, 1);
    assert.notEqual(storedTokens[0].tokenHash, cookie.value);
    assert.equal(storedTokens[0].tokenHash, hashToken(cookie.value));
  });

  it("rejects duplicate email registration with 409", async () => {
    const payload = {
      email: "dup@example.com",
      password: "Password123",
      firstName: "Sam",
      lastName: "Lee",
    };

    const first = await request("/api/auth/register", { method: "POST", body: payload });
    assert.equal(first.status, 201);

    const second = await request("/api/auth/register", { method: "POST", body: payload });
    assert.equal(second.status, 409);
  });

  it("prevents public self-registration as ADMIN or STAFF", async () => {
    for (const role of ["ADMIN", "STAFF"]) {
      const { status, data } = await request("/api/auth/register", {
        method: "POST",
        body: {
          email: `${role.toLowerCase()}@example.com`,
          password: "Password123",
          firstName: "Test",
          lastName: role,
          role,
        },
      });
      assert.equal(status, 400);
      assert.equal(data.status, "error");
    }
  });

  it("rejects invalid registration payloads", async () => {
    const { status, data } = await request("/api/auth/register", {
      method: "POST",
      body: {
        email: "not-an-email",
        password: "short",
        firstName: "",
        lastName: "",
      },
    });

    assert.equal(status, 400);
    assert.equal(data.message, "Validation failed");
    assert.ok(data.errors);
  });

  it("logs in with valid credentials and rejects invalid credentials generically", async () => {
    await request("/api/auth/register", {
      method: "POST",
      body: {
        email: "recipient@example.com",
        password: "Password123",
        firstName: "Maya",
        lastName: "Nair",
        role: "RECIPIENT",
      },
    });

    const loginOk = await request("/api/auth/login", {
      method: "POST",
      body: { email: "RECIPIENT@example.com", password: "Password123" },
    });
    assert.equal(loginOk.status, 200);
    assert.ok(loginOk.data.data.accessToken);
    assert.equal("passwordHash" in loginOk.data.data.user, false);
    assert.equal("refreshToken" in loginOk.data.data, false);
    assert.ok(extractRefreshCookie(loginOk.response));

    const wrongPass = await request("/api/auth/login", {
      method: "POST",
      body: { email: "recipient@example.com", password: "WrongPassword1" },
    });
    assert.equal(wrongPass.status, 401);
    assert.equal(wrongPass.data.message, "Invalid email or password");

    const unknownEmail = await request("/api/auth/login", {
      method: "POST",
      body: { email: "nobody@example.com", password: "Password123" },
    });
    assert.equal(unknownEmail.status, 401);
    assert.equal(unknownEmail.data.message, "Invalid email or password");
  });

  it("blocks login for suspended accounts", async () => {
    const passwordHash = await hashPassword("Password123");
    mockPrisma.seedUser({
      email: "suspended@example.com",
      passwordHash,
      status: "SUSPENDED",
    });

    const { status } = await request("/api/auth/login", {
      method: "POST",
      body: { email: "suspended@example.com", password: "Password123" },
    });
    assert.equal(status, 403);
  });

  it("protects /api/auth/me and /api/users/me with Bearer access token verification", async () => {
    const missing = await request("/api/auth/me");
    assert.equal(missing.status, 401);

    const reg = await request("/api/auth/register", {
      method: "POST",
      body: {
        email: "me@example.com",
        password: "Password123",
        firstName: "Riya",
        lastName: "Sen",
      },
    });
    const accessToken = reg.data.data.accessToken;
    const refreshCookie = extractRefreshCookie(reg.response).value;

    const ok = await request("/api/auth/me", { token: accessToken });
    assert.equal(ok.status, 200);
    assert.equal(ok.data.data.user.email, "me@example.com");
    assert.equal("passwordHash" in ok.data.data.user, false);

    const usersMe = await request("/api/users/me", { token: accessToken });
    assert.equal(usersMe.status, 200);
    assert.equal(usersMe.data.data.user.id, reg.data.data.user.id);

    const badToken = await request("/api/auth/me", { token: `${accessToken}x` });
    assert.equal(badToken.status, 401);

    const refreshAsAccess = await request("/api/auth/me", { token: refreshCookie });
    assert.equal(refreshAsAccess.status, 401);
  });

  it("rotates refresh tokens and revokes the entire token family on reuse", async () => {
    const reg = await request("/api/auth/register", {
      method: "POST",
      body: {
        email: "rotate@example.com",
        password: "Password123",
        firstName: "Dev",
        lastName: "Patel",
      },
    });
    const firstCookie = extractRefreshCookie(reg.response).value;

    // Missing cookie -> 401
    const noCookie = await request("/api/auth/refresh", { method: "POST" });
    assert.equal(noCookie.status, 401);

    // First refresh succeeds and rotates token
    const refreshed = await request("/api/auth/refresh", {
      method: "POST",
      cookie: firstCookie,
    });
    assert.equal(refreshed.status, 200);
    assert.ok(refreshed.data.data.accessToken);
    assert.equal("refreshToken" in refreshed.data.data, false);

    const secondCookie = extractRefreshCookie(refreshed.response).value;
    assert.ok(secondCookie);
    assert.notEqual(secondCookie, firstCookie);

    // Replaying the revoked first cookie triggers reuse detection -> 401
    const replay = await request("/api/auth/refresh", {
      method: "POST",
      cookie: firstCookie,
    });
    assert.equal(replay.status, 401);

    // Even the newer second cookie in the same family is now revoked -> 401
    const afterReplay = await request("/api/auth/refresh", {
      method: "POST",
      cookie: secondCookie,
    });
    assert.equal(afterReplay.status, 401);
  });

  it("revokes refresh token on logout and is idempotent without cookie", async () => {
    const reg = await request("/api/auth/register", {
      method: "POST",
      body: {
        email: "logout@example.com",
        password: "Password123",
        firstName: "Kiran",
        lastName: "Das",
      },
    });
    const cookie = extractRefreshCookie(reg.response).value;

    const logoutRes = await request("/api/auth/logout", {
      method: "POST",
      cookie,
    });
    assert.equal(logoutRes.status, 200);
    assert.match(extractRefreshCookie(logoutRes.response).rawHeader, /Max-Age=0|Expires=Thu, 01 Jan 1970/i);

    const refreshAfterLogout = await request("/api/auth/refresh", {
      method: "POST",
      cookie,
    });
    assert.equal(refreshAfterLogout.status, 401);

    const idempotent = await request("/api/auth/logout", { method: "POST" });
    assert.equal(idempotent.status, 200);
  });

  it("revokes all sessions for current user on /api/auth/logout-all", async () => {
    const reg = await request("/api/auth/register", {
      method: "POST",
      body: {
        email: "sessions@example.com",
        password: "Password123",
        firstName: "Neha",
        lastName: "Roy",
      },
    });
    const cookie1 = extractRefreshCookie(reg.response).value;

    const login2 = await request("/api/auth/login", {
      method: "POST",
      body: { email: "sessions@example.com", password: "Password123" },
    });
    const cookie2 = extractRefreshCookie(login2.response).value;
    const accessToken = login2.data.data.accessToken;

    const logoutAll = await request("/api/auth/logout-all", {
      method: "POST",
      token: accessToken,
    });
    assert.equal(logoutAll.status, 200);

    const r1 = await request("/api/auth/refresh", { method: "POST", cookie: cookie1 });
    const r2 = await request("/api/auth/refresh", { method: "POST", cookie: cookie2 });
    assert.equal(r1.status, 401);
    assert.equal(r2.status, 401);
  });
});

describe("Profile updates & role-based authorisation", () => {
  async function seedAndLogin(email, role, firstName = "User") {
    const passwordHash = await hashPassword("Password123");
    const user = mockPrisma.seedUser({ email, passwordHash, role, firstName });
    const login = await request("/api/auth/login", {
      method: "POST",
      body: { email, password: "Password123" },
    });
    return { user, token: login.data.data.accessToken };
  }

  it("allows user to update own profile with validation", async () => {
    const { token } = await seedAndLogin("profile@example.com", "DONOR");

    const empty = await request("/api/users/me", {
      method: "PATCH",
      token,
      body: {},
    });
    assert.equal(empty.status, 400);

    const badDate = await request("/api/users/me", {
      method: "PATCH",
      token,
      body: { dateOfBirth: "28-12-1990" },
    });
    assert.equal(badDate.status, 400);

    const updated = await request("/api/users/me", {
      method: "PATCH",
      token,
      body: {
        displayName: "Alex D.",
        dateOfBirth: "1990-05-15",
        preferredLanguage: "en",
      },
    });
    assert.equal(updated.status, 200);
    assert.equal(updated.data.data.user.profile.displayName, "Alex D.");
  });

  it("enforces ownership and role hierarchy across DONOR, RECIPIENT, STAFF, ADMIN", async () => {
    const donor = await seedAndLogin("donor@livfit.test", "DONOR", "Donor");
    const recipient = await seedAndLogin("recipient@livfit.test", "RECIPIENT", "Recipient");
    const staff = await seedAndLogin("staff@livfit.test", "STAFF", "Staff");
    const admin = await seedAndLogin("admin@livfit.test", "ADMIN", "Admin");

    // DONOR cannot list users or view another user
    assert.equal((await request("/api/users", { token: donor.token })).status, 403);
    assert.equal(
      (await request(`/api/users/${recipient.user.id}`, { token: donor.token })).status,
      403,
    );
    // DONOR can view own record
    assert.equal(
      (await request(`/api/users/${donor.user.id}`, { token: donor.token })).status,
      200,
    );

    // Invalid UUID rejected with 400
    assert.equal(
      (await request("/api/users/not-a-uuid", { token: admin.token })).status,
      400,
    );

    // STAFF can list only DONOR & RECIPIENT
    const staffList = await request("/api/users", { token: staff.token });
    assert.equal(staffList.status, 200);
    assert.equal(staffList.data.data.items.length, 2);
    assert.ok(
      staffList.data.data.items.every((u) => ["DONOR", "RECIPIENT"].includes(u.role)),
    );

    // STAFF cannot filter for ADMIN or access ADMIN record
    assert.equal(
      (await request("/api/users?role=ADMIN", { token: staff.token })).status,
      403,
    );
    assert.equal(
      (await request(`/api/users/${admin.user.id}`, { token: staff.token })).status,
      403,
    );
    // STAFF can view DONOR and own record
    assert.equal(
      (await request(`/api/users/${donor.user.id}`, { token: staff.token })).status,
      200,
    );
    assert.equal(
      (await request(`/api/users/${staff.user.id}`, { token: staff.token })).status,
      200,
    );

    // ADMIN can list all 4 users and filter by role
    const adminList = await request("/api/users?page=1&limit=10", { token: admin.token });
    assert.equal(adminList.status, 200);
    assert.equal(adminList.data.data.items.length, 4);
    assert.equal(adminList.data.data.pagination.total, 4);

    const adminFiltered = await request("/api/users?role=STAFF", { token: admin.token });
    assert.equal(adminFiltered.status, 200);
    assert.equal(adminFiltered.data.data.items.length, 1);
    assert.equal(adminFiltered.data.data.items[0].email, "staff@livfit.test");
  });
});
