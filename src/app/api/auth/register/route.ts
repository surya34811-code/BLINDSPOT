import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { registerSchema } from "@/lib/validation";
import { hashPassword, setSessionCookie, signSessionToken } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: "Validation failed",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const emailNormalized = parsed.data.email.trim().toLowerCase();
    const existing = await prisma.user.findUnique({
      where: { email: emailNormalized },
      select: { id: true },
    });

    if (existing) {
      return NextResponse.json(
        { ok: false, error: "An account with this college email already exists." },
        { status: 409 }
      );
    }

    const roleRecord = await prisma.role.findUnique({
      where: { name: parsed.data.userCategory },
    });
    if (!roleRecord) {
      return NextResponse.json(
        { ok: false, error: "System role configuration is incomplete." },
        { status: 500 }
      );
    }

    const passwordHash = hashPassword(parsed.data.password);

    const createdUser = await prisma.user.create({
      data: {
        email: emailNormalized,
        fullName: parsed.data.fullName.trim(),
        passwordHash,
        accountStatus: "ACTIVE",
        userRoles: {
          create: {
            roleId: roleRecord.id,
            approvalStatus: "APPROVED",
            approvedAt: new Date(),
          },
        },
      },
      select: {
        id: true,
        email: true,
        fullName: true,
        accountStatus: true,
      },
    });

    const roles = [parsed.data.userCategory];
    const token = await signSessionToken({
      userId: createdUser.id,
      email: createdUser.email,
      roles,
    });
    await setSessionCookie(token);

    await writeAuditLog({
      actorUserId: createdUser.id,
      actorRole: parsed.data.userCategory,
      action: "USER_REGISTERED",
      targetEntityType: "USER",
      targetEntityId: createdUser.id,
      metadata: { role: parsed.data.userCategory },
    });

    return NextResponse.json(
      {
        ok: true,
        user: {
          ...createdUser,
          roles,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[auth/register] Error:", err);
    return NextResponse.json(
      { ok: false, error: "Unable to complete registration." },
      { status: 500 }
    );
  }
}
