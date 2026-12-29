import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  canAccessHelpRequests,
  formatHelpTimestamp,
  getPriorityMeta,
  getStatusMeta,
  normalizeHelpMessage,
  normalizeHelpRequest,
  upsertHelpRequest,
} from "../src/utils/helpRequestUtils.js";
import { ROLES } from "../src/utils/roleAccess.js";
import {
  createHelpRequestSchema,
  replyHelpRequestSchema,
} from "../src/validators/helpRequest.validator.js";

describe("Help request validators", () => {
  it("validates create request payloads and defaults priority to MEDIUM", () => {
    const ok = createHelpRequestSchema.safeParse({
      subject: "  Diet question  ",
      body: "  Can I have curd at night?  ",
    });
    assert.equal(ok.success, true);
    assert.equal(ok.data.subject, "Diet question");
    assert.equal(ok.data.body, "Can I have curd at night?");
    assert.equal(ok.data.priority, "MEDIUM");

    const explicitPriority = createHelpRequestSchema.safeParse({
      subject: "Soreness",
      body: "Shoulder feels tight",
      priority: "HIGH",
    });
    assert.equal(explicitPriority.success, true);
    assert.equal(explicitPriority.data.priority, "HIGH");

    assert.equal(
      createHelpRequestSchema.safeParse({
        subject: "A",
        body: "Too short subject",
      }).success,
      false,
    );
    assert.equal(
      createHelpRequestSchema.safeParse({
        subject: "Valid",
        body: "   ",
      }).success,
      false,
    );
    assert.equal(
      createHelpRequestSchema.safeParse({
        subject: "Valid",
        body: "Body",
        priority: "CRITICAL",
      }).success,
      false,
    );
  });

  it("validates follow-up replies and rejects empty text", () => {
    const ok = replyHelpRequestSchema.safeParse({
      body: "  Thanks, feeling better today! ",
    });
    assert.equal(ok.success, true);
    assert.equal(ok.data.body, "Thanks, feeling better today!");

    assert.equal(replyHelpRequestSchema.safeParse({ body: "" }).success, false);
    assert.equal(replyHelpRequestSchema.safeParse({ body: "   " }).success, false);
  });
});

describe("Help request utilities & role access", () => {
  it("allows both DONOR and RECIPIENT access to Help & Support", () => {
    assert.equal(canAccessHelpRequests(ROLES.DONOR), true);
    assert.equal(canAccessHelpRequests(ROLES.RECIPIENT), true);
    assert.equal(canAccessHelpRequests(null), false);
    assert.equal(canAccessHelpRequests(undefined), false);
    assert.equal(canAccessHelpRequests("UNKNOWN"), false);
  });

  it("normalizes requests and clearly distinguishes staff replies from user messages", () => {
    const raw = {
      id: "req-1",
      userId: "user-1",
      userName: "Arun K",
      subject: "Diet question",
      status: "OPEN",
      priority: "HIGH",
      createdAt: "2026-12-29T10:00:00.000Z",
      updatedAt: "2026-12-29T10:05:00.000Z",
      messages: [
        {
          id: "m-1",
          senderId: "user-1",
          senderRole: "RECIPIENT",
          sender: "user",
          senderName: "Arun K",
          body: "Can I eat curd at night?",
          createdAt: "2026-12-29T10:00:00.000Z",
        },
        {
          id: "m-2",
          senderId: "staff-1",
          senderRole: "STAFF",
          sender: "staff",
          senderName: "Dr. Rajesh Menon",
          body: "Yes, a small bowl is fine.",
          createdAt: "2026-12-29T10:05:00.000Z",
        },
        {
          id: "m-3",
          senderId: "admin-1",
          senderRole: "ADMIN",
          sender: "staff",
          senderName: "Dr. Priya Nair",
          body: "Let us know how you feel tomorrow.",
          createdAt: "2026-12-29T10:06:00.000Z",
        },
      ],
    };

    const normalized = normalizeHelpRequest(raw);
    assert.equal(normalized.status, "OPEN");
    assert.equal(normalized.isResolved, false);
    assert.equal(normalized.messages.length, 3);
    assert.equal(normalized.messages[0].isStaff, false);
    assert.equal(normalized.messages[1].isStaff, true);
    assert.equal(normalized.messages[2].isStaff, true);
    assert.equal(normalized.messages[1].senderName, "Dr. Rajesh Menon");

    const resolved = normalizeHelpRequest({ ...raw, status: "RESOLVED" });
    assert.equal(resolved.isResolved, true);
    assert.equal(getStatusMeta("OPEN").label, "OPEN");
    assert.equal(getStatusMeta("RESOLVED").label, "RESOLVED");
    assert.equal(getPriorityMeta("URGENT").label, "URGENT");
    assert.equal(normalizeHelpMessage({ senderRole: "DONOR", body: "Hi" }).isStaff, false);
    assert.equal(formatHelpTimestamp("invalid-date"), "");
  });

  it("upserts created or updated requests and sorts newest updatedAt first", () => {
    const older = normalizeHelpRequest({
      id: "req-1",
      subject: "Older",
      status: "OPEN",
      updatedAt: "2026-12-29T08:00:00.000Z",
      messages: [],
    });
    const newer = normalizeHelpRequest({
      id: "req-2",
      subject: "Newer",
      status: "OPEN",
      updatedAt: "2026-12-29T09:00:00.000Z",
      messages: [],
    });

    const initial = upsertHelpRequest([older], newer);
    assert.deepEqual(
      initial.map((r) => r.id),
      ["req-2", "req-1"],
    );

    const updatedOlder = {
      id: "req-1",
      subject: "Older",
      status: "RESOLVED",
      updatedAt: "2026-12-29T10:00:00.000Z",
      messages: [
        { id: "m-1", senderRole: "STAFF", sender: "staff", body: "All set!" },
      ],
    };
    const afterReply = upsertHelpRequest(initial, updatedOlder);
    assert.deepEqual(
      afterReply.map((r) => r.id),
      ["req-1", "req-2"],
    );
    assert.equal(afterReply[0].isResolved, true);
    assert.equal(afterReply[0].messages[0].isStaff, true);
  });
});
