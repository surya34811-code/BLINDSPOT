// @vitest-environment node
import { describe, expect, it } from "vitest";
import { detectImageMimeFromBytes, validateImageBuffer } from "@/lib/storage";

describe("Image Upload Security & Magic-Byte Validation", () => {
  it("recognizes valid JPEG, PNG, and WebP signatures", () => {
    const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]);
    const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
    const webp = Buffer.from("RIFF1234WEBP", "ascii");

    expect(detectImageMimeFromBytes(jpeg)).toBe("image/jpeg");
    expect(detectImageMimeFromBytes(png)).toBe("image/png");
    expect(detectImageMimeFromBytes(webp)).toBe("image/webp");

    expect(validateImageBuffer(png, "image/png", "photo.png").ok).toBe(true);
  });

  it("rejects disguised SVG/HTML payloads pretending to be PNG", () => {
    const svg = Buffer.from("<svg onload=alert(1)></svg>", "utf8");
    const check = validateImageBuffer(svg, "image/png", "evil.png");
    expect(check.ok).toBe(false);
  });

  it("rejects disallowed MIME types and oversized buffers", () => {
    const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
    expect(validateImageBuffer(png, "image/svg+xml", "icon.svg").ok).toBe(false);

    const oversized = Buffer.alloc(6 * 1024 * 1024, 0xff);
    oversized[0] = 0xff;
    oversized[1] = 0xd8;
    oversized[2] = 0xff;
    expect(validateImageBuffer(oversized, "image/jpeg", "huge.jpg").ok).toBe(false);
  });
});
