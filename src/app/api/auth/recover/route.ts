import { NextResponse } from "next/server";
import { passwordRecoverySchema } from "@/lib/validation";
import { getProviderCapabilityStatus } from "@/lib/config";
import { writeAuditLog } from "@/lib/audit";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = passwordRecoverySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: "Enter a valid institutional college email address.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const { smtpOtpConfigured } = getProviderCapabilityStatus();

  await writeAuditLog({
    action: "PASSWORD_RECOVERY_REQUESTED",
    targetEntityType: "AUTH",
    targetEntityId: parsed.data.email.toLowerCase(),
    metadata: { smtpOtpConfigured },
  });

  if (!smtpOtpConfigured) {
    return NextResponse.json(
      {
        ok: false,
        configured: false,
        error:
          "Email/OTP delivery is not configured in this environment (SMTP_HOST/SMTP_USER missing). Password recovery cannot send emails until an institutional SMTP provider is connected.",
      },
      { status: 501 }
    );
  }

  return NextResponse.json({
    ok: true,
    configured: true,
    message:
      "If an account exists for that college email, password recovery instructions will be sent.",
  });
}
