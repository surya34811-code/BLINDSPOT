// @vitest-environment node
import { afterAll, describe, expect, it } from "vitest";
import { prisma } from "@/lib/db";

describe("PostgreSQL Database Seed & Report Operations", () => {
  let createdLostId: string | null = null;

  afterAll(async () => {
    if (createdLostId) {
      await prisma.lostReport.delete({ where: { id: createdLostId } }).catch(() => {});
    }
    await prisma.$disconnect();
  });

  it("contains seeded roles, categories, and campus locations", async () => {
    const [roles, categories, locations] = await Promise.all([
      prisma.role.findMany(),
      prisma.itemCategory.findMany(),
      prisma.campusLocation.findMany(),
    ]);

    expect(roles.length).toBeGreaterThanOrEqual(4);
    expect(categories.length).toBeGreaterThanOrEqual(6);
    expect(locations.length).toBeGreaterThanOrEqual(6);
  });

  it("creates, queries, updates, and closes a LostReport in PostgreSQL", async () => {
    const student = await prisma.user.findUnique({
      where: { email: "alex.rivera@student.campus.edu" },
    });
    const category = await prisma.itemCategory.findFirst();
    const location = await prisma.campusLocation.findFirst();

    expect(student).not.toBeNull();
    expect(category).not.toBeNull();
    expect(location).not.toBeNull();

    const created = await prisma.lostReport.create({
      data: {
        reporterId: student!.id,
        categoryId: category!.id,
        locationId: location!.id,
        itemName: "Vitest Integration Lost Calculator",
        description: "Scientific graphing calculator left after morning exam.",
        brand: "Texas Instruments",
        color: "Black",
        distinguishingCharacteristics: "Initials AR scratched on back cover",
        lostDate: new Date("2026-12-09T09:00:00Z"),
        status: "ACTIVE",
      },
    });
    createdLostId = created.id;

    expect(created.status).toBe("ACTIVE");

    const updated = await prisma.lostReport.update({
      where: { id: created.id },
      data: { status: "CLOSED" },
    });
    expect(updated.status).toBe("CLOSED");
  });
});
