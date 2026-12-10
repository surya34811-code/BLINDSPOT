import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser, isStaffOrAdmin } from "@/lib/auth";
import { readStoredImage } from "@/lib/storage";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ ok: false, error: "Authentication required" }, { status: 401 });
  }

  const { id } = await context.params;
  const image = await prisma.itemImage.findUnique({
    where: { id },
    include: {
      lostReport: { select: { reporterId: true } },
      foundReport: { select: { finderId: true } },
    },
  });

  if (!image) {
    return NextResponse.json({ ok: false, error: "Image not found" }, { status: 404 });
  }

  const isOwnerOrFinder =
    (image.lostReport && image.lostReport.reporterId === user.id) ||
    (image.foundReport && image.foundReport.finderId === user.id);

  // Privacy-first: raw item images are only returned to the uploader or Security Staff / Admin
  if (!isOwnerOrFinder && !isStaffOrAdmin(user)) {
    return NextResponse.json(
      { ok: false, error: "Image access restricted to report owner and authorized staff." },
      { status: 403 }
    );
  }

  const bytes = await readStoredImage(image.storageKey);
  if (!bytes) {
    return NextResponse.json({ ok: false, error: "Stored image file missing" }, { status: 404 });
  }

  return new NextResponse(new Uint8Array(bytes), {
    status: 200,
    headers: {
      "Content-Type": image.mimeType,
      "Content-Length": String(bytes.length),
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, max-age=300",
    },
  });
}
