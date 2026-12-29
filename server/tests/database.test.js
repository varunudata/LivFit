import "dotenv/config";
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

const EXPECTED_MODELS = [
  "user",
  "userProfile",
  "refreshToken",
  "careAssignment",
  "foodItem",
  "dietLog",
  "dietLogItem",
  "workoutVideo",
  "workoutSession",
  "progressEntry",
  "report",
  "helpRequest",
  "helpRequestMessage",
  "userSetting",
  "appSetting",
];

describe("Prisma schema & client verification", () => {
  it("exposes all expected model delegates on PrismaClient", () => {
    const adapter = new PrismaPg({
      connectionString:
        process.env.TEST_DATABASE_URL ??
        "postgresql://placeholder:placeholder@localhost:5432/livfit_check",
    });
    const client = new PrismaClient({ adapter });

    for (const model of EXPECTED_MODELS) {
      assert.equal(
        typeof client[model]?.findMany,
        "function",
        `Expected PrismaClient.${model} delegate to exist`,
      );
    }
  });

  const liveTestDbUrl = process.env.TEST_DATABASE_URL;

  it(
    "performs real PostgreSQL CRUD, unique constraint, and cascade delete",
    {
      skip: liveTestDbUrl
        ? false
        : "Set TEST_DATABASE_URL to an isolated PostgreSQL test database to run live DB tests",
    },
    async () => {
      assert.notEqual(
        liveTestDbUrl,
        process.env.DATABASE_URL,
        "TEST_DATABASE_URL must point to an isolated database, not DATABASE_URL",
      );
      const adapter = new PrismaPg({ connectionString: liveTestDbUrl });
      const db = new PrismaClient({ adapter });
      const testEmail = `phase1-test-${Date.now()}@livfit.test`;

      try {
        await db.$connect();

        const created = await db.user.create({
          data: {
            email: testEmail,
            passwordHash: "$argon2id$placeholder-for-db-constraint-test",
            role: "DONOR",
            profile: {
              create: {
                firstName: "DB",
                lastName: "Check",
              },
            },
            settings: {
              create: {},
            },
          },
          include: { profile: true, settings: true },
        });

        assert.equal(created.email, testEmail);
        assert.ok(created.profile);
        assert.ok(created.settings);

        await assert.rejects(
          () =>
            db.user.create({
              data: {
                email: testEmail,
                passwordHash: "$argon2id$duplicate-check",
                role: "RECIPIENT",
              },
            }),
          (err) => err?.code === "P2002",
        );

        await db.user.delete({ where: { id: created.id } });
        const profileAfterDelete = await db.userProfile.findUnique({
          where: { userId: created.id },
        });
        assert.equal(profileAfterDelete, null);
      } finally {
        await db.user.deleteMany({ where: { email: testEmail } }).catch(() => {});
        await db.$disconnect();
      }
    },
  );
});
