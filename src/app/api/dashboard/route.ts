import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser, isStaffOrAdmin } from "@/lib/auth";
import { getAiFoundationStatus } from "@/lib/ai/service";
import { serializeFoundReport, serializeLostReport } from "@/lib/privacy";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ ok: false, error: "Authentication required" }, { status: 401 });
  }

  const isPrivileged = isStaffOrAdmin(user);

  const [
    myLostCount,
    myFoundCount,
    myMatchesCount,
    myRecoveredCount,
    recentLost,
    recentFound,
    notifications,
    recentAudit,
  ] = await Promise.all([
    prisma.lostReport.count({ where: { reporterId: user.id } }),
    prisma.foundReport.count({ where: { finderId: user.id } }),
    prisma.potentialMatch.count({
      where: {
        OR: [
          { lostReport: { reporterId: user.id } },
          { foundReport: { finderId: user.id } },
        ],
      },
    }),
    prisma.lostReport.count({
      where: { reporterId: user.id, status: "RECOVERED" },
    }),
    prisma.lostReport.findMany({
      where: isPrivileged ? undefined : { reporterId: user.id },
      orderBy: { createdAt: "desc" },
      take: 5,
      include: {
        category: { select: { id: true, name: true } },
        location: { select: { id: true, name: true } },
      },
    }),
    prisma.foundReport.findMany({
      where: isPrivileged ? undefined : { finderId: user.id },
      orderBy: { createdAt: "desc" },
      take: 5,
      include: {
        category: { select: { id: true, name: true } },
        location: { select: { id: true, name: true } },
      },
    }),
    prisma.notification.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
    prisma.auditLog.findMany({
      where: { actorUserId: user.id },
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
  ]);

  return NextResponse.json({
    ok: true,
    user,
    stats: {
      totalLostReports: myLostCount,
      totalFoundReports: myFoundCount,
      potentialMatches: myMatchesCount,
      recoveredItems: myRecoveredCount,
    },
    recentReports: [
      ...recentLost.map((r) => ({
        ...serializeLostReport(r, user),
        category: r.category,
        location: r.location,
      })),
      ...recentFound.map((r) => ({
        ...serializeFoundReport(r, user),
        category: r.category,
        location: r.location,
      })),
    ]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 6),
    notifications,
    recentActivity: recentAudit,
    aiStatus: getAiFoundationStatus(),
  });
}
