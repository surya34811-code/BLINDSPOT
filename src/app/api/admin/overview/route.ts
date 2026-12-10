import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser, hasAnyRole } from "@/lib/auth";
import { getAiFoundationStatus } from "@/lib/ai/service";
import { AGENT_REGISTRY } from "@/lib/agents/orchestrator";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ ok: false, error: "Authentication required" }, { status: 401 });
  }
  if (!hasAnyRole(user, ["ADMIN", "SECURITY_STAFF"])) {
    return NextResponse.json(
      { ok: false, error: "Forbidden: Security Staff or Administrator role required." },
      { status: 403 }
    );
  }

  const isAdmin = hasAnyRole(user, ["ADMIN"]);

  const [
    lostCount,
    foundCount,
    matchCount,
    claimCount,
    users,
    pendingRoleRequests,
    recentLost,
    recentFound,
    matches,
    claims,
    agentExecutions,
    auditLogs,
  ] = await Promise.all([
    prisma.lostReport.count(),
    prisma.foundReport.count(),
    prisma.potentialMatch.count(),
    prisma.claim.count(),
    isAdmin
      ? prisma.user.findMany({
          orderBy: { createdAt: "desc" },
          take: 25,
          select: {
            id: true,
            email: true,
            fullName: true,
            accountStatus: true,
            createdAt: true,
            userRoles: {
              select: {
                id: true,
                approvalStatus: true,
                role: { select: { name: true } },
              },
            },
          },
        })
      : [],
    isAdmin
      ? prisma.userRole.findMany({
          where: { approvalStatus: "PENDING_APPROVAL" },
          include: {
            user: { select: { id: true, email: true, fullName: true } },
            role: { select: { name: true } },
          },
        })
      : [],
    prisma.lostReport.findMany({
      orderBy: { createdAt: "desc" },
      take: 15,
      include: {
        category: { select: { name: true } },
        location: { select: { name: true } },
      },
    }),
    prisma.foundReport.findMany({
      orderBy: { createdAt: "desc" },
      take: 15,
      include: {
        category: { select: { name: true } },
        location: { select: { name: true } },
      },
    }),
    prisma.potentialMatch.findMany({
      orderBy: { createdAt: "desc" },
      take: 15,
      include: {
        lostReport: { select: { id: true, itemName: true } },
        foundReport: { select: { id: true, itemName: true } },
      },
    }),
    prisma.claim.findMany({
      orderBy: { createdAt: "desc" },
      take: 15,
      include: {
        foundReport: { select: { id: true, itemName: true } },
        claimant: { select: { id: true, fullName: true, email: true } },
      },
    }),
    prisma.agentExecution.findMany({
      orderBy: { startedAt: "desc" },
      take: 20,
    }),
    prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 25,
      include: {
        actor: { select: { fullName: true, email: true } },
      },
    }),
  ]);

  return NextResponse.json({
    ok: true,
    isAdmin,
    counts: {
      lostCount,
      foundCount,
      matchCount,
      claimCount,
      pendingApprovals: pendingRoleRequests.length,
    },
    users,
    pendingRoleRequests,
    recentLost,
    recentFound,
    matches,
    claims,
    agentExecutions,
    agentRegistry: AGENT_REGISTRY,
    auditLogs,
    aiStatus: getAiFoundationStatus(),
  });
}
