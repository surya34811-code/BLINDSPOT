import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getCurrentUser, hasAnyRole } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";

const roleDecisionSchema = z.object({
  userRoleId: z.string().min(1),
  decision: z.enum(["APPROVED", "REJECTED"]),
});

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ ok: false, error: "Authentication required" }, { status: 401 });
  }
  if (!hasAnyRole(user, ["ADMIN"])) {
    return NextResponse.json(
      { ok: false, error: "Forbidden: Only Administrators can approve staff roles." },
      { status: 403 }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = roleDecisionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "Invalid request payload" }, { status: 400 });
  }

  const existing = await prisma.userRole.findUnique({
    where: { id: parsed.data.userRoleId },
    include: { role: true },
  });
  if (!existing) {
    return NextResponse.json({ ok: false, error: "Role request not found" }, { status: 404 });
  }

  const updated = await prisma.userRole.update({
    where: { id: existing.id },
    data: {
      approvalStatus: parsed.data.decision,
      approvedByUserId: user.id,
      approvedAt: new Date(),
    },
  });

  await writeAuditLog({
    actorUserId: user.id,
    actorRole: "ADMIN",
    action: `ROLE_REQUEST_${parsed.data.decision}`,
    targetEntityType: "USER_ROLE",
    targetEntityId: updated.id,
    metadata: { targetUserId: existing.userId, roleName: existing.role.name },
  });

  return NextResponse.json({ ok: true, userRole: updated });
}
