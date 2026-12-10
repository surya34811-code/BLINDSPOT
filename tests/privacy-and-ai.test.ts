// @vitest-environment node
import { describe, expect, it } from "vitest";
import { serializeFoundReport, serializeLostReport } from "@/lib/privacy";
import { aiServices, getAiFoundationStatus } from "@/lib/ai/service";
import type { AuthenticatedUser } from "@/lib/auth";

describe("Privacy Masking & AI Foundation Honesty", () => {
  const studentA: AuthenticatedUser = {
    id: "user-a",
    email: "a@student.campus.edu",
    fullName: "Student A",
    roles: ["STUDENT"],
    accountStatus: "ACTIVE",
  };
  const studentB: AuthenticatedUser = {
    id: "user-b",
    email: "b@student.campus.edu",
    fullName: "Student B",
    roles: ["STUDENT"],
    accountStatus: "ACTIVE",
  };
  const staffUser: AuthenticatedUser = {
    id: "staff-1",
    email: "security@campus.edu",
    fullName: "Security Desk",
    roles: ["SECURITY_STAFF"],
    accountStatus: "ACTIVE",
  };

  it("hides FoundReport physicalStorageInfo from unauthorized students", () => {
    const foundRecord = {
      id: "f-1",
      finderId: studentA.id,
      itemName: "Silver Laptop",
      description: "Found in Library",
      brand: "Apple",
      color: "Silver",
      foundDetail: "Desk 4",
      foundDate: new Date(),
      foundTimeApprox: "14:00",
      physicalStorageInfo: "Security Vault Locker B2",
      status: "ACTIVE",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const otherView = serializeFoundReport(foundRecord, studentB);
    expect(otherView.physicalStorageInfo).not.toContain("Locker B2");
    expect(otherView.foundDetail).toBeNull();

    const staffView = serializeFoundReport(foundRecord, staffUser);
    expect(staffView.physicalStorageInfo).toBe("Security Vault Locker B2");
  });

  it("hides LostReport distinguishingCharacteristics from other students", () => {
    const lostRecord = {
      id: "l-1",
      reporterId: studentA.id,
      itemName: "Backpack",
      description: "Black commuter backpack",
      brand: "Osprey",
      color: "Black",
      distinguishingCharacteristics: "Secret sewn patch inside top pocket",
      lastSeenDetail: "Room 101",
      lostDate: new Date(),
      lostTimeApprox: "10:00",
      status: "ACTIVE",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const otherView = serializeLostReport(lostRecord, studentB);
    expect(otherView.distinguishingCharacteristics).not.toContain("Secret sewn patch");

    const ownerView = serializeLostReport(lostRecord, studentA);
    expect(ownerView.distinguishingCharacteristics).toContain("Secret sewn patch");
  });

  it("reports unconfigured AI providers honestly without generating fake matches", async () => {
    const status = getAiFoundationStatus();
    expect(status.visionAnalysis).toBe("UNCONFIGURED");
    expect(status.deterministicSignals).toBe("READY");

    const matchRes = await aiServices.investigation.investigatePair({
      lostReportId: "l1",
      foundReportId: "f1",
      signals: aiServices.similarity.calculateSignals({
        lostCategoryId: "c1",
        foundCategoryId: "c1",
        lostDate: new Date("2026-12-09T10:00:00Z"),
        foundDate: new Date("2026-12-09T13:00:00Z"),
        lostLocationZone: "Central",
        foundLocationZone: "Central",
        lostColor: "Silver",
        foundColor: "Silver",
      }),
    });

    expect(matchRes.available).toBe(false);
    expect(matchRes.status).toBe("UNCONFIGURED");
    expect(matchRes.data).toBeUndefined();
  });
});
