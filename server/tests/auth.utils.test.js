import assert from "node:assert/strict";
import { describe, it } from "node:test";
import jwt from "jsonwebtoken";
import { parseCookies, REFRESH_TOKEN_COOKIE_NAME } from "../src/utils/cookies.js";
import { hashPassword, verifyPassword } from "../src/utils/password.js";
import {
  hashToken,
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
} from "../src/utils/tokens.js";

describe("Password hashing (Argon2id)", () => {
  it("hashes passwords with Argon2id and never returns plain text", async () => {
    const plain = "StrongPass123";
    const hash = await hashPassword(plain);

    assert.notEqual(hash, plain);
    assert.ok(hash.startsWith("$argon2id$"), "Expected Argon2id hash prefix");
    assert.equal(await verifyPassword(hash, plain), true);
    assert.equal(await verifyPassword(hash, "WrongPass123"), false);
  });

  it("handles malformed hashes safely", async () => {
    assert.equal(await verifyPassword("not-a-hash", "StrongPass123"), false);
    assert.equal(await verifyPassword("", "StrongPass123"), false);
  });
});

describe("JWT access and refresh token helpers", () => {
  const sampleUser = { id: "11111111-1111-4111-8111-111111111111", role: "DONOR" };

  it("signs and verifies access tokens", () => {
    const token = signAccessToken(sampleUser);
    const payload = verifyAccessToken(token);

    assert.equal(payload.sub, sampleUser.id);
    assert.equal(payload.role, sampleUser.role);
    assert.equal(payload.type, "access");
  });

  it("signs and verifies refresh tokens with familyId and expiry", () => {
    const { token, familyId, expiresAt } = signRefreshToken(sampleUser);
    const payload = verifyRefreshToken(token);

    assert.equal(payload.sub, sampleUser.id);
    assert.equal(payload.familyId, familyId);
    assert.equal(payload.type, "refresh");
    assert.ok(expiresAt instanceof Date && expiresAt > new Date());
  });

  it("rejects cross-use of access and refresh tokens", () => {
    const accessToken = signAccessToken(sampleUser);
    const { token: refreshToken } = signRefreshToken(sampleUser);

    assert.throws(() => verifyRefreshToken(accessToken));
    assert.throws(() => verifyAccessToken(refreshToken));
  });

  it("rejects tampered and expired tokens", () => {
    const accessToken = signAccessToken(sampleUser);
    assert.throws(() => verifyAccessToken(`${accessToken}tampered`));

    const expired = jwt.sign(
      { sub: sampleUser.id, role: sampleUser.role, type: "access" },
      process.env.JWT_SECRET,
      { expiresIn: -10, issuer: "livfit-api", audience: "livfit-clients" },
    );
    assert.throws(() => verifyAccessToken(expired));
  });

  it("produces deterministic SHA-256 hashes for refresh tokens", () => {
    const { token } = signRefreshToken(sampleUser);
    const digest = hashToken(token);

    assert.equal(digest.length, 64);
    assert.equal(digest, hashToken(token));
    assert.notEqual(digest, token);
  });
});

describe("Cookie parsing", () => {
  it("extracts refresh token cookie cleanly", () => {
    const parsed = parseCookies(
      `theme=light; ${REFRESH_TOKEN_COOKIE_NAME}=abc.def.ghi; other=1`,
    );
    assert.equal(parsed[REFRESH_TOKEN_COOKIE_NAME], "abc.def.ghi");
    assert.equal(parsed.theme, "light");
  });

  it("returns empty object when header is missing", () => {
    assert.deepEqual(parseCookies(undefined), {});
    assert.deepEqual(parseCookies(""), {});
  });
});
