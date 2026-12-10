import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAiFoundationStatus } from "@/lib/ai/service";
import { getProviderCapabilityStatus } from "@/lib/config";

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({
      ok: true,
      database: "CONNECTED",
      providers: getProviderCapabilityStatus(),
      ai: getAiFoundationStatus(),
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error("[health] Database check failed:", err);
    return NextResponse.json(
      { ok: false, database: "UNAVAILABLE", error: "Database connection failed" },
      { status: 503 }
    );
  }
}
