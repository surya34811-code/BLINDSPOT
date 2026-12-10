import { PrismaClient, RoleName } from "@prisma/client";
import crypto from "node:crypto";

const prisma = new PrismaClient();

function hashDevPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

async function main() {
  console.log("Seeding The Lost & Found Detective development database...");

  // 1. Roles
  const roleDefinitions: Array<{ name: RoleName; description: string }> = [
    { name: "STUDENT", description: "Enrolled student who can report and claim items." },
    {
      name: "FACULTY_STAFF",
      description: "Faculty or department staff member who can report and claim items.",
    },
    {
      name: "SECURITY_STAFF",
      description: "Approved Lost & Found / Security staff managing custody and verification.",
    },
    {
      name: "ADMIN",
      description: "System administrator managing approvals, fraud escalations, and audits.",
    },
  ];

  const roleMap = new Map<RoleName, string>();
  for (const r of roleDefinitions) {
    const role = await prisma.role.upsert({
      where: { name: r.name },
      update: { description: r.description },
      create: r,
    });
    roleMap.set(r.name, role.id);
  }

  // 2. Categories
  const categoriesData = [
    { slug: "electronics", name: "Electronics & Chargers", isHighSensitivity: true },
    { slug: "wallets-ids", name: "Wallets, Cards & Campus IDs", isHighSensitivity: true },
    { slug: "keys", name: "Keys & Access Fobs", isHighSensitivity: true },
    { slug: "bags", name: "Bags & Backpacks", isHighSensitivity: false },
    { slug: "books", name: "Books & Notebooks", isHighSensitivity: false },
    { slug: "drinkware", name: "Water Bottles & Tumblers", isHighSensitivity: false },
    { slug: "eyewear", name: "Eyewear & Watches", isHighSensitivity: false },
    { slug: "apparel", name: "Jackets & Accessories", isHighSensitivity: false },
  ];

  const categoryMap = new Map<string, string>();
  for (const c of categoriesData) {
    const cat = await prisma.itemCategory.upsert({
      where: { slug: c.slug },
      update: { name: c.name, isHighSensitivity: c.isHighSensitivity },
      create: c,
    });
    categoryMap.set(c.slug, cat.id);
  }

  // 3. Campus Locations
  const locationsData = [
    { code: "LIB-MAIN", name: "Main Library — Reading Hall", zone: "Central", building: "Library" },
    { code: "SCI-BLK", name: "Science & Engineering Block", zone: "North", building: "Science Hall" },
    { code: "STU-UNION", name: "Student Union & Atrium", zone: "Central", building: "Union" },
    { code: "CAFE-COM", name: "Central Cafeteria & Commons", zone: "Central", building: "Commons" },
    { code: "SPORT-CTR", name: "Athletic & Sports Complex", zone: "East", building: "Sports Center" },
    { code: "DORM-N", name: "North Residence Quad", zone: "North", building: "North Hall" },
    { code: "ADMIN-BLD", name: "Administration & Registrar Hall", zone: "West", building: "Admin Hall" },
    { code: "SEC-DESK", name: "Campus Security & Lost & Found Desk", zone: "Central", building: "Security Office" },
  ];

  const locationMap = new Map<string, string>();
  for (const loc of locationsData) {
    const created = await prisma.campusLocation.upsert({
      where: { code: loc.code },
      update: { name: loc.name, zone: loc.zone, building: loc.building },
      create: loc,
    });
    locationMap.set(loc.code, created.id);
  }

  // 4. Development Users (non-production demo credentials documented in README)
  const devPasswordHash = hashDevPassword("DetectiveDemo123!");

  const adminUser = await prisma.user.upsert({
    where: { email: "admin@campus.edu" },
    update: {},
    create: {
      email: "admin@campus.edu",
      fullName: "Elena Vance (Campus Admin)",
      passwordHash: devPasswordHash,
      emailVerifiedAt: new Date(),
      accountStatus: "ACTIVE",
    },
  });

  const securityUser = await prisma.user.upsert({
    where: { email: "security@campus.edu" },
    update: {},
    create: {
      email: "security@campus.edu",
      fullName: "Marcus Cole (Security Desk)",
      passwordHash: devPasswordHash,
      emailVerifiedAt: new Date(),
      accountStatus: "ACTIVE",
    },
  });

  const studentUser = await prisma.user.upsert({
    where: { email: "alex.rivera@student.campus.edu" },
    update: {},
    create: {
      email: "alex.rivera@student.campus.edu",
      fullName: "Alex Rivera",
      passwordHash: devPasswordHash,
      emailVerifiedAt: new Date(),
      accountStatus: "ACTIVE",
    },
  });

  const facultyUser = await prisma.user.upsert({
    where: { email: "dr.patel@campus.edu" },
    update: {},
    create: {
      email: "dr.patel@campus.edu",
      fullName: "Dr. Priya Patel",
      passwordHash: devPasswordHash,
      emailVerifiedAt: new Date(),
      accountStatus: "ACTIVE",
    },
  });

  await prisma.userRole.upsert({
    where: { userId_roleId: { userId: adminUser.id, roleId: roleMap.get("ADMIN")! } },
    update: {},
    create: {
      userId: adminUser.id,
      roleId: roleMap.get("ADMIN")!,
      approvalStatus: "APPROVED",
      approvedAt: new Date(),
    },
  });

  await prisma.userRole.upsert({
    where: { userId_roleId: { userId: securityUser.id, roleId: roleMap.get("SECURITY_STAFF")! } },
    update: {},
    create: {
      userId: securityUser.id,
      roleId: roleMap.get("SECURITY_STAFF")!,
      approvalStatus: "APPROVED",
      approvedByUserId: adminUser.id,
      approvedAt: new Date(),
    },
  });

  await prisma.userRole.upsert({
    where: { userId_roleId: { userId: studentUser.id, roleId: roleMap.get("STUDENT")! } },
    update: {},
    create: {
      userId: studentUser.id,
      roleId: roleMap.get("STUDENT")!,
      approvalStatus: "APPROVED",
      approvedAt: new Date(),
    },
  });

  await prisma.userRole.upsert({
    where: { userId_roleId: { userId: facultyUser.id, roleId: roleMap.get("FACULTY_STAFF")! } },
    update: {},
    create: {
      userId: facultyUser.id,
      roleId: roleMap.get("FACULTY_STAFF")!,
      approvalStatus: "APPROVED",
      approvedAt: new Date(),
    },
  });

  // Pending Security Staff elevation request for Admin workflow testing
  await prisma.userRole.upsert({
    where: { userId_roleId: { userId: facultyUser.id, roleId: roleMap.get("SECURITY_STAFF")! } },
    update: {},
    create: {
      userId: facultyUser.id,
      roleId: roleMap.get("SECURITY_STAFF")!,
      approvalStatus: "PENDING_APPROVAL",
      requestedReason: "Science Lab Coordinator handling departmental Lost & Found drawer.",
    },
  });

  // 5. Seed initial reports only if empty
  const existingLostCount = await prisma.lostReport.count();
  if (existingLostCount === 0) {
    const lost1 = await prisma.lostReport.create({
      data: {
        reporterId: studentUser.id,
        categoryId: categoryMap.get("electronics")!,
        locationId: locationMap.get("LIB-MAIN")!,
        itemName: "Silver Wireless Noise-Canceling Headphones",
        description:
          "Over-ear wireless headphones left on a study carrel on the second floor quiet wing.",
        brand: "Sony",
        color: "Silver",
        distinguishingCharacteristics:
          "Small blue geometric sticker on the left earcup and minor scuff on the headband.",
        lastSeenDetail: "2nd floor quiet study desk #14",
        lostDate: new Date(Date.now() - 1000 * 60 * 60 * 18),
        lostTimeApprox: "16:30",
        status: "MATCHING",
      },
    });

    await prisma.lostReport.create({
      data: {
        reporterId: studentUser.id,
        categoryId: categoryMap.get("drinkware")!,
        locationId: locationMap.get("SPORT-CTR")!,
        itemName: "Insulated Matte Teal Water Bottle",
        description: "32oz stainless steel water bottle left near the indoor track benches.",
        brand: "Hydro Flask",
        color: "Teal",
        distinguishingCharacteristics:
          "Dented bottom rim and white campus robotics club decal.",
        lastSeenDetail: "Bleacher row B",
        lostDate: new Date(Date.now() - 1000 * 60 * 60 * 48),
        lostTimeApprox: "18:00",
        status: "ACTIVE",
      },
    });

    await prisma.foundReport.create({
      data: {
        finderId: securityUser.id,
        categoryId: categoryMap.get("electronics")!,
        locationId: locationMap.get("LIB-MAIN")!,
        itemName: "Silver Over-Ear Headphones",
        description:
          "Found on a study desk in the Main Library reading hall after closing sweep.",
        brand: "Sony",
        color: "Silver",
        foundDetail: "2nd floor reading hall desk",
        foundDate: new Date(Date.now() - 1000 * 60 * 60 * 14),
        foundTimeApprox: "20:15",
        physicalStorageInfo: "Main Security Desk — Vault Locker B4",
        status: "ACTIVE",
      },
    });

    await prisma.foundReport.create({
      data: {
        finderId: facultyUser.id,
        categoryId: categoryMap.get("keys")!,
        locationId: locationMap.get("SCI-BLK")!,
        itemName: "Keychain with Brass Keys and Black Keycard",
        description: "Found outside Chemistry Lab 302 after afternoon seminar.",
        brand: null,
        color: "Brass / Black",
        foundDetail: "Outside Room 302",
        foundDate: new Date(Date.now() - 1000 * 60 * 60 * 6),
        foundTimeApprox: "14:45",
        physicalStorageInfo: "Science Hall Office 201 locked drawer (pending Security transfer)",
        status: "ACTIVE",
      },
    });

    await prisma.notification.create({
      data: {
        userId: studentUser.id,
        type: "SYSTEM_STATUS",
        title: "Lost Report Logged — AI Provider Pending Configuration",
        message: `Your report "${lost1.itemName}" is active. Automated AI matching activates once AI provider credentials are configured.`,
        linkUrl: "/dashboard/reports",
      },
    });

    await prisma.agentExecution.create({
      data: {
        agentName: "SupervisorAgent",
        correlationId: crypto.randomUUID(),
        targetEntityType: "LOST_REPORT",
        targetEntityId: lost1.id,
        status: "UNCONFIGURED",
        inputSummary: { reportKind: "LOST", seed: true },
        errorMessage: "AI providers not configured in .env; manual review active.",
        latencyMs: 4,
        completedAt: new Date(),
      },
    });

    await prisma.auditLog.create({
      data: {
        actorUserId: adminUser.id,
        actorRole: "ADMIN",
        action: "SEED_INITIALIZED",
        targetEntityType: "SYSTEM",
        targetEntityId: "bootstrap",
        metadata: { categories: categoriesData.length, locations: locationsData.length },
      },
    });
  }

  console.log("Development database seeded successfully.");
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
