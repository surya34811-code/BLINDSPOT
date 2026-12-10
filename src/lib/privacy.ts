import type { AuthenticatedUser } from "@/lib/auth";
import { isStaffOrAdmin } from "@/lib/auth";

export interface SanitizedReportViewer {
  user: AuthenticatedUser | null;
}

/**
 * Masks sensitive fields on LostReport responses:
 * - Only the report owner or Security Staff / Admin can see distinguishingCharacteristics
 *   and reporter identity details.
 */
export function serializeLostReport<
  T extends {
    id: string;
    reporterId: string;
    itemName: string;
    description: string;
    brand: string | null;
    color: string | null;
    distinguishingCharacteristics: string;
    lastSeenDetail: string | null;
    lostDate: Date;
    lostTimeApprox: string | null;
    status: string;
    createdAt: Date;
    updatedAt: Date;
  },
>(report: T, user: AuthenticatedUser | null) {
  const canViewSensitive =
    Boolean(user && user.id === report.reporterId) || isStaffOrAdmin(user);

  return {
    id: report.id,
    kind: "LOST" as const,
    itemName: report.itemName,
    description: report.description,
    brand: report.brand,
    color: report.color,
    distinguishingCharacteristics: canViewSensitive
      ? report.distinguishingCharacteristics
      : "[Protected — visible only to report owner and authorized staff]",
    lastSeenDetail: canViewSensitive ? report.lastSeenDetail : null,
    lostDate: report.lostDate.toISOString(),
    lostTimeApprox: report.lostTimeApprox,
    status: report.status,
    isOwner: Boolean(user && user.id === report.reporterId),
    createdAt: report.createdAt.toISOString(),
    updatedAt: report.updatedAt.toISOString(),
  };
}

/**
 * Masks sensitive fields on FoundReport responses:
 * - physicalStorageInfo is NEVER exposed to regular students/faculty other than
 *   the finder who submitted it, Security Staff, or Administrators.
 */
export function serializeFoundReport<
  T extends {
    id: string;
    finderId: string;
    itemName: string;
    description: string;
    brand: string | null;
    color: string | null;
    foundDetail: string | null;
    foundDate: Date;
    foundTimeApprox: string | null;
    physicalStorageInfo: string;
    status: string;
    createdAt: Date;
    updatedAt: Date;
  },
>(report: T, user: AuthenticatedUser | null) {
  const canViewStorage =
    Boolean(user && user.id === report.finderId) || isStaffOrAdmin(user);

  return {
    id: report.id,
    kind: "FOUND" as const,
    itemName: report.itemName,
    description: report.description,
    brand: report.brand,
    color: report.color,
    foundDetail: canViewStorage ? report.foundDetail : null,
    foundDate: report.foundDate.toISOString(),
    foundTimeApprox: report.foundTimeApprox,
    physicalStorageInfo: canViewStorage
      ? report.physicalStorageInfo
      : "[Restricted — released only after verified ownership approval]",
    status: report.status,
    isFinder: Boolean(user && user.id === report.finderId),
    createdAt: report.createdAt.toISOString(),
    updatedAt: report.updatedAt.toISOString(),
  };
}
