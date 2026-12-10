import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getProviderCapabilityStatus } from "@/lib/config";

export async function GET() {
  const user = await getCurrentUser();
  const providers = getProviderCapabilityStatus();
  return NextResponse.json({
    ok: true,
    user,
    providers: {
      googleOAuthConfigured: providers.googleOAuthConfigured,
      smtpOtpConfigured: providers.smtpOtpConfigured,
    },
  });
}
