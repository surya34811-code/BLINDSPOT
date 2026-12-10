import { z } from "zod";
import { getAppConfig } from "@/lib/config";

export const PUBLIC_REGISTRATION_ROLES = ["STUDENT", "FACULTY_STAFF"] as const;
export const ALL_REPORT_STATUSES = [
  "ACTIVE",
  "MATCHING",
  "PENDING_VERIFICATION",
  "CLAIM_PENDING",
  "RECOVERED",
  "CLOSED",
] as const;

export function isAllowedCollegeEmail(email: string): boolean {
  const normalized = email.trim().toLowerCase();
  const atIndex = normalized.lastIndexOf("@");
  if (atIndex === -1) return false;
  const domain = normalized.slice(atIndex + 1);
  const { allowedCollegeDomains } = getAppConfig();
  if (allowedCollegeDomains.length === 0) return true;
  return allowedCollegeDomains.includes(domain);
}

export const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, "Full name must be at least 2 characters").max(120),
    email: z
      .string()
      .trim()
      .email("Enter a valid college email address")
      .max(200)
      .refine(isAllowedCollegeEmail, {
        message: "Email must belong to an approved institutional college domain",
      }),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(128)
      .regex(/[A-Z]/, "Password must include at least one uppercase letter")
      .regex(/[a-z]/, "Password must include at least one lowercase letter")
      .regex(/[0-9]/, "Password must include at least one number"),
    confirmPassword: z.string(),
    userCategory: z.enum(PUBLIC_REGISTRATION_ROLES, {
      errorMap: () => ({
        message: "Select Student or Faculty/Staff. Privileged staff roles require admin approval.",
      }),
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address").max(200),
  password: z.string().min(1, "Password is required").max(128),
});

export const passwordRecoverySchema = z.object({
  email: z
    .string()
    .trim()
    .email("Enter a valid college email address")
    .max(200)
    .refine(isAllowedCollegeEmail, {
      message: "Email must belong to an approved institutional college domain",
    }),
});

export const lostReportSchema = z.object({
  itemName: z.string().trim().min(2, "Item name is required").max(120),
  categoryId: z.string().trim().min(1, "Item category is required"),
  description: z
    .string()
    .trim()
    .min(10, "Please provide at least 10 characters describing the item")
    .max(2000),
  brand: z.string().trim().max(80).optional().or(z.literal("")),
  color: z.string().trim().max(60).optional().or(z.literal("")),
  distinguishingCharacteristics: z
    .string()
    .trim()
    .min(4, "Provide at least one distinguishing detail (e.g., sticker, scratch, case)")
    .max(1000),
  locationId: z.string().trim().min(1, "Last-seen campus location is required"),
  lastSeenDetail: z.string().trim().max(240).optional().or(z.literal("")),
  lostDate: z.string().refine((val) => !Number.isNaN(Date.parse(val)), {
    message: "Enter a valid lost date",
  }),
  lostTimeApprox: z.string().trim().max(40).optional().or(z.literal("")),
});

export const foundReportSchema = z.object({
  itemName: z.string().trim().min(2, "Item name is required").max(120),
  categoryId: z.string().trim().min(1, "Item category is required"),
  description: z
    .string()
    .trim()
    .min(10, "Please provide at least 10 characters describing the item")
    .max(2000),
  brand: z.string().trim().max(80).optional().or(z.literal("")),
  color: z.string().trim().max(60).optional().or(z.literal("")),
  locationId: z.string().trim().min(1, "Found campus location is required"),
  foundDetail: z.string().trim().max(240).optional().or(z.literal("")),
  foundDate: z.string().refine((val) => !Number.isNaN(Date.parse(val)), {
    message: "Enter a valid found date",
  }),
  foundTimeApprox: z.string().trim().max(40).optional().or(z.literal("")),
  physicalStorageInfo: z
    .string()
    .trim()
    .min(3, "Physical storage location is required (protected from unauthorized users)")
    .max(300),
});

export const reportUpdateSchema = z.object({
  itemName: z.string().trim().min(2).max(120).optional(),
  description: z.string().trim().min(10).max(2000).optional(),
  brand: z.string().trim().max(80).optional().nullable(),
  color: z.string().trim().max(60).optional().nullable(),
  distinguishingCharacteristics: z.string().trim().min(4).max(1000).optional(),
  physicalStorageInfo: z.string().trim().min(3).max(300).optional(),
  status: z.enum(ALL_REPORT_STATUSES).optional(),
});

export const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type LostReportInput = z.infer<typeof lostReportSchema>;
export type FoundReportInput = z.infer<typeof foundReportSchema>;
export type ReportUpdateInput = z.infer<typeof reportUpdateSchema>;
