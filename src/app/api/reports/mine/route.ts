import { NextResponse } from "next/server";
import type { Prisma, ReportStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { ALL_REPORT_STATUSES } from "@/lib/validation";
import { serializeFoundReport, serializeLostReport } from "@/lib/privacy";

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ ok: false, error: "Authentication required" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const kind = searchParams.get("kind")?.toUpperCase() ?? "ALL";
  const q = searchParams.get("q")?.trim() ?? "";
  const categoryId = searchParams.get("categoryId")?.trim() ?? "";
  const statusParam = searchParams.get("status")?.trim() ?? "";

  const statusFilter =
    statusParam && (ALL_REPORT_STATUSES as readonly string[]).includes(statusParam)
      ? (statusParam as ReportStatus)
      : undefined;

  const lostWhere: Prisma.LostReportWhereInput = { reporterId: user.id };
  const foundWhere: Prisma.FoundReportWhereInput = { finderId: user.id };

  if (categoryId) {
    lostWhere.categoryId = categoryId;
    foundWhere.categoryId = categoryId;
  }
  if (statusFilter) {
    lostWhere.status = statusFilter;
    foundWhere.status = statusFilter;
  }
  if (q) {
    const textOr = [
      { itemName: { contains: q, mode: "insensitive" as const } },
      { description: { contains: q, mode: "insensitive" as const } },
      { brand: { contains: q, mode: "insensitive" as const } },
      { color: { contains: q, mode: "insensitive" as const } },
    ];
    lostWhere.OR = textOr;
    foundWhere.OR = textOr;
  }

  const [lostRows, foundRows] = await Promise.all([
    kind === "FOUND"
      ? []
      : prisma.lostReport.findMany({
          where: lostWhere,
          orderBy: { createdAt: "desc" },
          include: {
            category: { select: { id: true, name: true, slug: true } },
            location: { select: { id: true, name: true, zone: true, building: true } },
            images: { select: { id: true, mimeType: true } },
          },
        }),
    kind === "LOST"
      ? []
      : prisma.foundReport.findMany({
          where: foundWhere,
          orderBy: { createdAt: "desc" },
          include: {
            category: { select: { id: true, name: true, slug: true } },
            location: { select: { id: true, name: true, zone: true, building: true } },
            images: { select: { id: true, mimeType: true } },
          },
        }),
  ]);

  return NextResponse.json({
    ok: true,
    lostReports: lostRows.map((r) => ({
      ...serializeLostReport(r, user),
      category: r.category,
      location: r.location,
      imageIds: r.images.map((i) => i.id),
    })),
    foundReports: foundRows.map((r) => ({
      ...serializeFoundReport(r, user),
      category: r.category,
      location: r.location,
      imageIds: r.images.map((i) => i.id),
    })),
  });
}
