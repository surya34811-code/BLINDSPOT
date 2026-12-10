import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";

export async function writeAuditLog(params: {
  actorUserId?: string | null;
  actorRole?: string | null;
  action: string;
  targetEntityType: string;
  targetEntityId: string;
  metadata?: Prisma.InputJsonValue;
}) {
  try {
    await prisma.auditLog.create({
      data: {
        actorUserId: params.actorUserId ?? null,
        actorRole: params.actorRole ?? null,
        action: params.action,
        targetEntityType: params.targetEntityType,
        targetEntityId: params.targetEntityId,
        metadata: params.metadata ?? undefined,
      },
    });
  } catch (err) {
    console.error("[audit] Failed to persist audit log entry:", err);
  }
}
