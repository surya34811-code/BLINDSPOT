import { NextResponse } from "next/server";
import type { Prisma, ReportStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { ALL_REPORT_STATUSES, lostReportSchema } from "@/lib/validation";
import { extractReportPayload } from "@/lib/report-parse";
import { saveValidatedImage } from "@/lib/storage";
import { serializeLostReport } from "@/lib/privacy";
import { writeAuditLog } from "@/lib/audit";
import { createCorrelationId, supervisorAgent } from "@/lib/agents/orchestrator";

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ ok: false, error: "Authentication required" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q")?.trim() ?? "";
  const categoryId = searchParams.get("categoryId")?.trim() ?? "";
  const statusParam = searchParams.get("status")?.trim() ?? "";
  const page = Math.max(1, Number(searchParams.get("page") ?? 1) || 1);
  const pageSize = Math.min(50, Math.max(1, Number(searchParams.get("pageSize") ?? 12) || 12));

  const where: Prisma.LostReportWhereInput = {};
  if (categoryId) where.categoryId = categoryId;
  if (statusParam && (ALL_REPORT_STATUSES as readonly string[]).includes(statusParam)) {
    where.status = statusParam as ReportStatus;
  }
  if (query) {
    where.OR = [
      { itemName: { contains: query, mode: "insensitive" } },
      { description: { contains: query, mode: "insensitive" } },
      { brand: { contains: query, mode: "insensitive" } },
      { color: { contains: query, mode: "insensitive" } },
    ];
  }

  const [total, items] = await Promise.all([
    prisma.lostReport.count({ where }),
    prisma.lostReport.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: {
        category: { select: { id: true, name: true, slug: true } },
        location: { select: { id: true, name: true, zone: true, building: true } },
        images: { select: { id: true, mimeType: true } },
      },
    }),
  ]);

  return NextResponse.json({
    ok: true,
    page,
    pageSize,
    total,
    reports: items.map((r) => ({
      ...serializeLostReport(r, user),
      category: r.category,
      location: r.location,
      imageIds: r.images.map((img) => img.id),
    })),
  });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ ok: false, error: "Authentication required" }, { status: 401 });
  }

  try {
    const { fields, imageFile } = await extractReportPayload(request);
    const parsed = lostReportSchema.safeParse(fields);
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

    const lostDateObj = new Date(parsed.data.lostDate);
    if (lostDateObj.getTime() > Date.now() + 1000 * 60 * 60 * 24) {
      return NextResponse.json(
        { ok: false, error: "Last-seen date cannot be in the future." },
        { status: 400 }
      );
    }

    let savedImage = null;
    if (imageFile) {
      try {
        savedImage = await saveValidatedImage(imageFile);
      } catch (imgErr) {
        return NextResponse.json(
          {
            ok: false,
            error: imgErr instanceof Error ? imgErr.message : "Invalid image upload",
          },
          { status: 400 }
        );
      }
    }

    const created = await prisma.lostReport.create({
      data: {
        reporterId: user.id,
        categoryId: parsed.data.categoryId,
        locationId: parsed.data.locationId,
        itemName: parsed.data.itemName,
        description: parsed.data.description,
        brand: parsed.data.brand || null,
        color: parsed.data.color || null,
        distinguishingCharacteristics: parsed.data.distinguishingCharacteristics,
        lastSeenDetail: parsed.data.lastSeenDetail || null,
        lostDate: lostDateObj,
        lostTimeApprox: parsed.data.lostTimeApprox || null,
        status: "ACTIVE",
        images: savedImage
          ? {
              create: {
                reportKind: "LOST",
                storageKey: savedImage.storageKey,
                originalFilename: savedImage.originalFilename,
                mimeType: savedImage.mimeType,
                fileSizeBytes: savedImage.fileSizeBytes,
                sha256Hash: savedImage.sha256Hash,
              },
            }
          : undefined,
      },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        location: { select: { id: true, name: true, zone: true, building: true } },
        images: { select: { id: true, mimeType: true } },
      },
    });

    await writeAuditLog({
      actorUserId: user.id,
      actorRole: user.roles[0] ?? "USER",
      action: "LOST_REPORT_CREATED",
      targetEntityType: "LOST_REPORT",
      targetEntityId: created.id,
      metadata: { categoryId: created.categoryId, hasImage: Boolean(savedImage) },
    });

    // Queue/record foundation Supervisor telemetry without faking AI match results
    await supervisorAgent.execute(
      {
        correlationId: createCorrelationId(),
        targetEntityType: "LOST_REPORT",
        targetEntityId: created.id,
      },
      { triggerEvent: "REPORT_CREATED", reportKind: "LOST" }
    );

    return NextResponse.json(
      {
        ok: true,
        report: {
          ...serializeLostReport(created, user),
          category: created.category,
          location: created.location,
          imageIds: created.images.map((i) => i.id),
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[reports/lost] Error:", err);
    return NextResponse.json(
      { ok: false, error: "Unable to create lost report." },
      { status: 500 }
    );
  }
}
