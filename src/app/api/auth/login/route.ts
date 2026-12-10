import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { loginSchema } from "@/lib/validation";
import { setSessionCookie, signSessionToken, verifyPassword } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: "Invalid email or password format",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const emailNormalized = parsed.data.email.trim().toLowerCase();
    const user = await prisma.user.findUnique({
      where: { email: emailNormalized },
      include: {
        userRoles: {
          where: { approvalStatus: "APPROVED" },
          include: { role: true },
        },
      },
    });

    if (!user || !user.passwordHash || !verifyPassword(parsed.data.password, user.passwordHash)) {
      return NextResponse.json(
        { ok: false, error: "Invalid email or password." },
        { status: 401 }
      );
    }

    if (user.accountStatus === "SUSPENDED") {
      return NextResponse.json(
        { ok: false, error: "This account is currently suspended. Contact Campus Administration." },
        { status: 403 }
      );
    }

    const roles = user.userRoles.map((ur) => ur.role.name);
    const token = await signSessionToken({
      userId: user.id,
      email: user.email,
      roles,
    });
    await setSessionCookie(token);

    await writeAuditLog({
      actorUserId: user.id,
      actorRole: roles[0] ?? "USER",
      action: "USER_LOGIN",
      targetEntityType: "USER",
      targetEntityId: user.id,
    });

    return NextResponse.json({
      ok: true,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        roles,
        accountStatus: user.accountStatus,
      },
    });
  } catch (err) {
    console.error("[auth/login] Error:", err);
    return NextResponse.json(
      { ok: false, error: "Authentication service error." },
      { status: 500 }
    );
  }
}
