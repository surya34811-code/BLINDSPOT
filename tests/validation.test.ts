// @vitest-environment node
import { describe, expect, it } from "vitest";
import {
  foundReportSchema,
  isAllowedCollegeEmail,
  lostReportSchema,
  registerSchema,
} from "@/lib/validation";

describe("Authentication & Reporting Validation Schemas", () => {
  it("accepts approved college domains and rejects personal email domains", () => {
    expect(isAllowedCollegeEmail("student@campus.edu")).toBe(true);
    expect(isAllowedCollegeEmail("alex@student.campus.edu")).toBe(true);
    expect(isAllowedCollegeEmail("outsider@gmail.com")).toBe(false);
  });

  it("blocks public registration for ADMIN or SECURITY_STAFF roles", () => {
    const res = registerSchema.safeParse({
      fullName: "Test User",
      email: "test@campus.edu",
      password: "Password123",
      confirmPassword: "Password123",
      userCategory: "ADMIN",
    });
    expect(res.success).toBe(false);
  });

  it("validates matching passwords and strong complexity on registration", () => {
    const mismatch = registerSchema.safeParse({
      fullName: "Jordan Lee",
      email: "jordan@student.campus.edu",
      password: "Password123",
      confirmPassword: "Password999",
      userCategory: "STUDENT",
    });
    expect(mismatch.success).toBe(false);

    const valid = registerSchema.safeParse({
      fullName: "Jordan Lee",
      email: "jordan@student.campus.edu",
      password: "Password123",
      confirmPassword: "Password123",
      userCategory: "STUDENT",
    });
    expect(valid.success).toBe(true);
  });

  it("requires distinguishing characteristics for lost reports and storage info for found reports", () => {
    const badLost = lostReportSchema.safeParse({
      itemName: "Keys",
      categoryId: "cat1",
      description: "Brass keys dropped outside library",
      distinguishingCharacteristics: "",
      locationId: "loc1",
      lostDate: "2026-12-09",
    });
    expect(badLost.success).toBe(false);

    const badFound = foundReportSchema.safeParse({
      itemName: "Keys",
      categoryId: "cat1",
      description: "Brass keys found outside library",
      locationId: "loc1",
      foundDate: "2026-12-09",
      physicalStorageInfo: "",
    });
    expect(badFound.success).toBe(false);
  });
});
