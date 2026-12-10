// @vitest-environment node
import { describe, expect, it } from "vitest";
import {
  hasAnyRole,
  hashPassword,
  isStaffOrAdmin,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
} from "@/lib/auth";

describe("Authentication Crypto & Deterministic RBAC", () => {
  it("hashes and verifies passwords with scrypt timing-safe check", () => {
    const hash = hashPassword("DetectiveDemo123!");
    expect(hash).toContain(":");
    expect(verifyPassword("DetectiveDemo123!", hash)).toBe(true);
    expect(verifyPassword("WrongPassword", hash)).toBe(false);
  });

  it("signs and verifies JWT session tokens", async () => {
    const token = await signSessionToken({
      userId: "usr_123",
      email: "alex@student.campus.edu",
      roles: ["STUDENT"],
    });
    const decoded = await verifySessionToken(token);
    expect(decoded).not.toBeNull();
    expect(decoded?.userId).toBe("usr_123");
    expect(decoded?.roles).toEqual(["STUDENT"]);
  });

  it("enforces deterministic role checks", () => {
    const student = {
      id: "1",
      email: "a@student.campus.edu",
      fullName: "A",
      roles: ["STUDENT" as const],
      accountStatus: "ACTIVE",
    };
    const staff = {
      id: "2",
      email: "s@campus.edu",
      fullName: "S",
      roles: ["SECURITY_STAFF" as const],
      accountStatus: "ACTIVE",
    };

    expect(isStaffOrAdmin(student)).toBe(false);
    expect(isStaffOrAdmin(staff)).toBe(true);
    expect(hasAnyRole(student, ["ADMIN"])).toBe(false);
  });
});
