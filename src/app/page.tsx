import React from "react";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { LandingPageClient } from "@/components/LandingPageClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const user = await getCurrentUser();

  let stats = {
    lostCount: 0,
    foundCount: 0,
    categoriesCount: 0,
    locationsCount: 0,
  };

  try {
    const [lostCount, foundCount, categoriesCount, locationsCount] = await Promise.all([
      prisma.lostReport.count(),
      prisma.foundReport.count(),
      prisma.itemCategory.count(),
      prisma.campusLocation.count({ where: { isActive: true } }),
    ]);
    stats = { lostCount, foundCount, categoriesCount, locationsCount };
  } catch (err) {
    console.error("[home] Unable to query live landing stats:", err);
  }

  return <LandingPageClient user={user} stats={stats} />;
}
