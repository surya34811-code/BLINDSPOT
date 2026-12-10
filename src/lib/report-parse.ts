export async function extractReportPayload(
  request: Request
): Promise<{ fields: Record<string, string>; imageFile: File | null }> {
  const contentType = request.headers.get("content-type") ?? "";
  if (contentType.includes("multipart/form-data")) {
    const formData = await request.formData();
    const fields: Record<string, string> = {};
    let imageFile: File | null = null;

    for (const [key, value] of formData.entries()) {
      if (key === "image" && value instanceof File && value.size > 0) {
        imageFile = value;
      } else if (typeof value === "string") {
        fields[key] = value;
      }
    }
    return { fields, imageFile };
  }

  const json = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const fields: Record<string, string> = {};
  for (const [k, v] of Object.entries(json)) {
    if (v !== undefined && v !== null) {
      fields[k] = String(v);
    }
  }
  return { fields, imageFile: null };
}
