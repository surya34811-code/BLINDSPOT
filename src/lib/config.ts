export interface ProviderCapabilityStatus {
  googleOAuthConfigured: boolean;
  smtpOtpConfigured: boolean;
  aiVisionConfigured: boolean;
  aiTextConfigured: boolean;
  aiEmbeddingConfigured: boolean;
}

const DEFAULT_MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

export function getAppConfig() {
  const allowedDomainsRaw = process.env.ALLOWED_COLLEGE_DOMAINS ?? "campus.edu,student.campus.edu";
  const allowedCollegeDomains = allowedDomainsRaw
    .split(",")
    .map((d) => d.trim().toLowerCase())
    .filter(Boolean);

  const maxUploadParsed = Number(process.env.MAX_UPLOAD_BYTES ?? DEFAULT_MAX_UPLOAD_BYTES);

  return {
    appUrl: process.env.APP_URL ?? "http://localhost:3000",
    sessionSecret:
      process.env.AUTH_SESSION_SECRET ||
      (process.env.NODE_ENV === "production"
        ? ""
        : "dev-only-insecure-fallback-change-in-env-32chars"),
    allowedCollegeDomains,
    imageStorageDriver: process.env.IMAGE_STORAGE_DRIVER ?? "local",
    imageStorageDir: process.env.IMAGE_STORAGE_DIR ?? "storage/uploads",
    maxUploadBytes:
      Number.isFinite(maxUploadParsed) && maxUploadParsed > 0
        ? maxUploadParsed
        : DEFAULT_MAX_UPLOAD_BYTES,
  };
}

export function getProviderCapabilityStatus(): ProviderCapabilityStatus {
  return {
    googleOAuthConfigured: Boolean(
      process.env.GOOGLE_CLIENT_ID?.trim() && process.env.GOOGLE_CLIENT_SECRET?.trim()
    ),
    smtpOtpConfigured: Boolean(
      process.env.SMTP_HOST?.trim() &&
        process.env.SMTP_USER?.trim() &&
        process.env.SMTP_PASSWORD?.trim()
    ),
    aiVisionConfigured: Boolean(
      process.env.AI_VISION_PROVIDER?.trim() && process.env.AI_VISION_API_KEY?.trim()
    ),
    aiTextConfigured: Boolean(
      process.env.AI_TEXT_PROVIDER?.trim() && process.env.AI_TEXT_API_KEY?.trim()
    ),
    aiEmbeddingConfigured: Boolean(
      process.env.AI_EMBEDDING_PROVIDER?.trim() && process.env.AI_EMBEDDING_API_KEY?.trim()
    ),
  };
}
