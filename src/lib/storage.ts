import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { getAppConfig } from "@/lib/config";
import { ALLOWED_IMAGE_MIME_TYPES } from "@/lib/validation";

export interface StoredImageMetadata {
  storageKey: string;
  originalFilename: string;
  mimeType: string;
  fileSizeBytes: number;
  sha256Hash: string;
}

/**
 * Deterministic magic-byte verification to ensure uploaded files are real raster images
 * (JPEG, PNG, or WebP) and never disguised scripts, SVG, or executables.
 */
export function detectImageMimeFromBytes(buffer: Buffer): string | null {
  if (buffer.length < 12) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return "image/jpeg";
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return "image/png";
  }

  // WebP: "RIFF" .... "WEBP"
  if (
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "image/webp";
  }

  return null;
}

function extensionForMime(mime: string): string {
  if (mime === "image/jpeg") return ".jpg";
  if (mime === "image/png") return ".png";
  if (mime === "image/webp") return ".webp";
  return ".bin";
}

export function validateImageBuffer(
  buffer: Buffer,
  declaredMime: string,
  originalFilename: string
): { ok: true; verifiedMime: string } | { ok: false; error: string } {
  const { maxUploadBytes } = getAppConfig();

  if (buffer.length === 0) {
    return { ok: false, error: "Uploaded image file is empty." };
  }
  if (buffer.length > maxUploadBytes) {
    return {
      ok: false,
      error: `Image exceeds maximum allowed size of ${Math.round(maxUploadBytes / (1024 * 1024))} MB.`,
    };
  }
  if (!ALLOWED_IMAGE_MIME_TYPES.has(declaredMime)) {
    return {
      ok: false,
      error: "Only JPEG, PNG, and WebP images are permitted.",
    };
  }

  const detectedMime = detectImageMimeFromBytes(buffer);
  if (!detectedMime || !ALLOWED_IMAGE_MIME_TYPES.has(detectedMime)) {
    return {
      ok: false,
      error: `File signature for "${originalFilename}" is not a valid JPEG, PNG, or WebP image.`,
    };
  }

  return { ok: true, verifiedMime: detectedMime };
}

export async function saveValidatedImage(file: File): Promise<StoredImageMetadata> {
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  const check = validateImageBuffer(buffer, file.type, file.name);
  if (!check.ok) {
    throw new Error(check.error);
  }

  const sha256Hash = crypto.createHash("sha256").update(buffer).digest("hex");
  const storageKey = `${crypto.randomUUID()}${extensionForMime(check.verifiedMime)}`;
  const { imageStorageDir } = getAppConfig();
  const rootDir = path.resolve(process.cwd(), imageStorageDir);

  await fs.mkdir(rootDir, { recursive: true });
  const targetPath = path.join(rootDir, storageKey);
  await fs.writeFile(targetPath, buffer);

  return {
    storageKey,
    originalFilename: path.basename(file.name).slice(0, 180) || "upload",
    mimeType: check.verifiedMime,
    fileSizeBytes: buffer.length,
    sha256Hash,
  };
}

export async function readStoredImage(storageKey: string): Promise<Buffer | null> {
  const safeKey = path.basename(storageKey);
  if (safeKey !== storageKey) return null;
  const { imageStorageDir } = getAppConfig();
  const targetPath = path.resolve(process.cwd(), imageStorageDir, safeKey);
  try {
    return await fs.readFile(targetPath);
  } catch {
    return null;
  }
}
