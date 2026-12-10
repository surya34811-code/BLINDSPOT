import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    const [categories, locations] = await Promise.all([
      prisma.itemCategory.findMany({
        orderBy: { name: "asc" },
        select: { id: true, slug: true, name: true, isHighSensitivity: true },
      }),
      prisma.campusLocation.findMany({
        where: { isActive: true },
        orderBy: { name: "asc" },
        select: { id: true, code: true, name: true, zone: true, building: true },
      }),
    ]);

    return NextResponse.json({ ok: true, categories, locations });
  } catch (err) {
    console.error("[meta] Failed to fetch metadata:", err);
    return NextResponse.json(
      { ok: false, error: "Unable to load campus metadata" },
      { status: 500 }
    );
  }
}
