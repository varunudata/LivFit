import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  forgotPasswordSchema,
  loginSchema,
  signUpSchema,
  verifyCodeSchema,
} from "../src/validators/auth.validator.js";
import { foodItemSchema } from "../src/validators/food.validator.js";
import {
  dailyTargetsSchema,
  inviteStaffSchema,
  profileSettingsSchema,
} from "../src/validators/settings.validator.js";
import { workoutVideoSchema } from "../src/validators/video.validator.js";

describe("Auth validators", () => {
  it("validates login credentials", () => {
    assert.equal(
      loginSchema.safeParse({ email: "doc@livfitcare.org", password: "secret" })
        .success,
      true,
    );
    assert.equal(
      loginSchema.safeParse({ email: "bad-email", password: "123" }).success,
      false,
    );
  });

  it("validates staff signup and password confirmation", () => {
    assert.equal(
      signUpSchema.safeParse({
        fullName: "Dr. Priya Nair",
        email: "priya@livfitcare.org",
        inviteCode: "CARE2026",
        password: "Password123",
        confirmPassword: "Password123",
      }).success,
      true,
    );
    const mismatch = signUpSchema.safeParse({
      fullName: "Dr. Priya Nair",
      email: "priya@livfitcare.org",
      inviteCode: "CARE2026",
      password: "Password123",
      confirmPassword: "Password456",
    });
    assert.equal(mismatch.success, false);
    const weakPw = signUpSchema.safeParse({
      fullName: "Dr. Priya Nair",
      email: "priya@livfitcare.org",
      inviteCode: "CARE2026",
      password: "onlyletters",
      confirmPassword: "onlyletters",
    });
    assert.equal(weakPw.success, false);
  });

  it("validates 6-digit verification code and forgot password email", () => {
    assert.equal(verifyCodeSchema.safeParse({ code: "123456" }).success, true);
    assert.equal(verifyCodeSchema.safeParse({ code: "12345" }).success, false);
    assert.equal(
      forgotPasswordSchema.safeParse({ email: "admin@livfitcare.org" }).success,
      true,
    );
  });
});

describe("Food library validator", () => {
  it("accepts valid non-negative food macros and coerces numeric strings", () => {
    const res = foodItemSchema.safeParse({
      name: "Oats porridge",
      unit: "bowl",
      kcal: "180",
      protein: "6.5",
      carbs: "30",
      fat: "3.2",
      salt: "0.2",
      fluid: "150",
    });
    assert.equal(res.success, true);
    assert.equal(res.data.kcal, 180);
    assert.equal(res.data.protein, 6.5);
  });

  it("rejects negative values and missing fields", () => {
    const res = foodItemSchema.safeParse({
      name: "Bad food",
      unit: "piece",
      kcal: "-10",
      protein: "",
      carbs: "0",
      fat: "0",
      salt: "0",
      fluid: "0",
    });
    assert.equal(res.success, false);
  });
});

describe("Workout video validator", () => {
  it("validates link source with URL and mm:ss duration", () => {
    assert.equal(
      workoutVideoSchema.safeParse({
        title: "Shoulder mobility",
        category: "Upper body",
        intensity: "Easy",
        duration: "08:30",
        fromWeek: "2",
        sourceType: "link",
        videoUrl: "https://vimeo.com/123456",
        fileName: "",
      }).success,
      true,
    );
  });

  it("rejects invalid duration or missing file when sourceType is file", () => {
    assert.equal(
      workoutVideoSchema.safeParse({
        title: "Bad duration",
        category: "Upper body",
        intensity: "Easy",
        duration: "8:99",
        fromWeek: "2",
        sourceType: "link",
        videoUrl: "https://vimeo.com/123456",
      }).success,
      false,
    );
    assert.equal(
      workoutVideoSchema.safeParse({
        title: "Local file missing",
        category: "Lower body",
        intensity: "Medium",
        duration: "10:00",
        fromWeek: "4",
        sourceType: "file",
        videoUrl: "",
        fileName: "",
      }).success,
      false,
    );
  });
});

describe("Settings validators", () => {
  it("validates profile update, staff invite, and daily targets", () => {
    assert.equal(
      profileSettingsSchema.safeParse({
        fullName: "Dr. Priya Nair",
        email: "priya@livfitcare.org",
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      }).success,
      true,
    );
    assert.equal(
      profileSettingsSchema.safeParse({
        fullName: "Dr. Priya Nair",
        email: "priya@livfitcare.org",
        currentPassword: "",
        newPassword: "NewPassword123",
        confirmPassword: "NewPassword123",
      }).success,
      false,
    );
    assert.equal(
      profileSettingsSchema.safeParse({
        fullName: "Dr. Priya Nair",
        email: "priya@livfitcare.org",
        currentPassword: "OldPassword1",
        newPassword: "NewPassword123",
        confirmPassword: "NewPassword123",
      }).success,
      true,
    );
    assert.equal(
      inviteStaffSchema.safeParse({
        fullName: "Dr. Kiran",
        email: "kiran@livfitcare.org",
        role: "Nutritionist",
      }).success,
      true,
    );
    assert.equal(
      dailyTargetsSchema.safeParse({
        calories: "2200",
        protein: "90",
        carbs: "280",
        fat: "70",
        salt: "5",
        fluid: "2000",
      }).success,
      true,
    );
    assert.equal(
      dailyTargetsSchema.safeParse({
        calories: "0",
        protein: "90",
        carbs: "280",
        fat: "70",
        salt: "5",
        fluid: "2000",
      }).success,
      false,
    );
  });
});
