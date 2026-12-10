import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser, isStaffOrAdmin } from "@/lib/auth";
import { reportUpdateSchema } from "@/lib/validation";
import { serializeFoundReport, serializeLostReport } from "@/lib/privacy";
import { writeAuditLog } from "@/lib/audit";

async function findReportById(id: string) {
  const lost = await prisma.lostReport.findUnique({
    where: { id },
    include: {
      category: { select: { id: true, name: true, slug: true } },
      location: { select: { id: true, name: true, zone: true, building: true } },
      images: { select: { id: true, mimeType: true } },
    },
  });
  if (lost) return { kind: "LOST" as const, record: lost };

  const found = await prisma.foundReport.findUnique({
    where: { id },
    include: {
      category: { select: { id: true, name: true, slug: true } },
      location: { select: { id: true, name: true, zone: true, building: true } },
      images: { select: { id: true, mimeType: true } },
    },
  });
  if (found) return { kind: "FOUND" as const, record: found };

  return null;
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ ok: false, error: "Authentication required" }, { status: 401 });
  }

  const { id } = await context.params;
  const found = await findReportById(id);
  if (!found) {
    return NextResponse.json({ ok: false, error: "Report not found" }, { status: 404 });
  }

  if (found.kind === "LOST") {
    return NextResponse.json({
      ok: true,
      report: {
        ...serializeLostReport(found.record, user),
        category: found.record.category,
        location: found.record.location,
        imageIds: found.record.images.map((i) => i.id),
      },
    });
  }

  return NextResponse.json({
    ok: true,
    report: {
      ...serializeFoundReport(found.record, user),
      category: found.record.category,
      location: found.record.location,
      imageIds: found.record.images.map((i) => i.id),
    },
  });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ ok: false, error: "Authentication required" }, { status: 401 });
  }

  const { id } = await context.params;
  const target = await findReportById(id);
  if (!target) {
    return NextResponse.json({ ok: false, error: "Report not found" }, { status: 404 });
  }

  const isOwner =
    target.kind === "LOST"
      ? target.record.reporterId === user.id
      : target.record.finderId === user.id;

  if (!isOwner && !isStaffOrAdmin(user)) {
    return NextResponse.json(
      { ok: false, error: "You do not have permission to edit this report." },
      { status: 403 }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = reportUpdateSchema.safeParse(body);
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

  if (target.kind === "LOST") {
    const updated = await prisma.lostReport.update({
      where: { id },
      data: {
        itemName: parsed.data.itemName,
        description: parsed.data.description,
        brand: parsed.data.brand,
        color: parsed.data.color,
        distinguishingCharacteristics: parsed.data.distinguishingCharacteristics,
        status: parsed.data.status,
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
      action: "LOST_REPORT_UPDATED",
      targetEntityType: "LOST_REPORT",
      targetEntityId: id,
    });

    return NextResponse.json({
      ok: true,
      report: {
        ...serializeLostReport(updated, user),
        category: updated.category,
        location: updated.location,
        imageIds: updated.images.map((i) => i.id),
      },
    });
  }

  const updated = await prisma.foundReport.update({
    where: { id },
    data: {
      itemName: parsed.data.itemName,
      description: parsed.data.description,
      brand: parsed.data.brand,
      color: parsed.data.color,
      physicalStorageInfo: parsed.data.physicalStorageInfo,
      status: parsed.data.status,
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
    action: "FOUND_REPORT_UPDATED",
    targetEntityType: "FOUND_REPORT",
    targetEntityId: id,
  });

  return NextResponse.json({
    ok: true,
    report: {
      ...serializeFoundReport(updated, user),
      category: updated.category,
      location: updated.location,
      imageIds: updated.images.map((i) => i.id),
    },
  });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ ok: false, error: "Authentication required" }, { status: 401 });
  }

  const { id } = await context.params;
  const target = await findReportById(id);
  if (!target) {
    return NextResponse.json({ ok: false, error: "Report not found" }, { status: 404 });
  }

  const isOwner =
    target.kind === "LOST"
      ? target.record.reporterId === user.id
      : target.record.finderId === user.id;

  if (!isOwner && !isStaffOrAdmin(user)) {
    return NextResponse.json(
      { ok: false, error: "You do not have permission to close or delete this report." },
      { status: 403 }
    );
  }

  if (target.kind === "LOST") {
    await prisma.lostReport.update({
      where: { id },
      data: { status: "CLOSED" },
    });
  } else {
    await prisma.foundReport.update({
      where: { id },
      data: { status: "CLOSED" },
    });
  }

  await writeAuditLog({
    actorUserId: user.id,
    actorRole: user.roles[0] ?? "USER",
    action: "REPORT_CLOSED",
    targetEntityType: target.kind === "LOST" ? "LOST_REPORT" : "FOUND_REPORT",
    targetEntityId: id,
  });

  return NextResponse.json({ ok: true, id, status: "CLOSED" });
}
