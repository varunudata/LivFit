import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  loginSchema,
  otpSchema,
  signUpSchema,
} from "../src/validators/auth.validator.js";
import {
  editProfileSchema,
  meldInputSchema,
} from "../src/validators/profile.validator.js";

describe("Auth validators", () => {
  it("validates login credentials cleanly", () => {
    const ok = loginSchema.safeParse({
      email: "  User@Example.com ",
      password: "Password123",
      rememberMe: true,
    });
    assert.equal(ok.success, true);
    assert.equal(ok.data.email, "user@example.com");

    const bad = loginSchema.safeParse({ email: "invalid", password: "" });
    assert.equal(bad.success, false);
  });

  it("validates email and phone signup flows including confirmation and terms", () => {
    const emailOk = signUpSchema.safeParse({
      channel: "email",
      fullName: "Arun Kumar",
      contact: "arun@example.com",
      password: "Password123",
      confirmPassword: "Password123",
      acceptedTerms: true,
    });
    assert.equal(emailOk.success, true);

    const phoneOk = signUpSchema.safeParse({
      channel: "phone",
      fullName: "Meena S",
      contact: "+91 98765 43210",
      password: "Password123",
      confirmPassword: "Password123",
      acceptedTerms: true,
    });
    assert.equal(phoneOk.success, true);

    const mismatch = signUpSchema.safeParse({
      channel: "email",
      fullName: "Arun Kumar",
      contact: "arun@example.com",
      password: "Password123",
      confirmPassword: "Different123",
      acceptedTerms: true,
    });
    assert.equal(mismatch.success, false);

    const noTerms = signUpSchema.safeParse({
      channel: "email",
      fullName: "Arun Kumar",
      contact: "arun@example.com",
      password: "Password123",
      confirmPassword: "Password123",
      acceptedTerms: false,
    });
    assert.equal(noTerms.success, false);
  });

  it("validates 6-digit OTP code", () => {
    assert.equal(otpSchema.safeParse({ code: "123456" }).success, true);
    assert.equal(otpSchema.safeParse({ code: "12345" }).success, false);
    assert.equal(otpSchema.safeParse({ code: "12a456" }).success, false);
  });
});

describe("Profile & MELD input validators", () => {
  it("validates positive numeric MELD inputs without computing clinical formulas", () => {
    assert.equal(
      meldInputSchema.safeParse({
        inr: "1.2",
        bilirubin: "1.8",
        creatinine: "1.0",
        sodium: "138",
      }).success,
      true,
    );

    assert.equal(
      meldInputSchema.safeParse({
        inr: "-1",
        bilirubin: "0",
        creatinine: "abc",
        sodium: "",
      }).success,
      false,
    );
  });

  it("validates profile update inputs", () => {
    assert.equal(
      editProfileSchema.safeParse({
        fullName: "Maheshwaran",
        phone: "+919876543210",
        surgeryWeek: "6",
      }).success,
      true,
    );
    assert.equal(
      editProfileSchema.safeParse({
        fullName: "A",
        surgeryWeek: "-2",
      }).success,
      false,
    );
  });
});
