import { NextResponse } from "next/server";
import { clearSessionCookie, getCurrentUser } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";

export async function POST() {
  const user = await getCurrentUser();
  await clearSessionCookie();
  if (user) {
    await writeAuditLog({
      actorUserId: user.id,
      actorRole: user.roles[0] ?? "USER",
      action: "USER_LOGOUT",
      targetEntityType: "USER",
      targetEntityId: user.id,
    });
  }
  return NextResponse.json({ ok: true });
}
