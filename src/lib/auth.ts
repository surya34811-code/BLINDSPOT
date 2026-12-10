import crypto from "node:crypto";
import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import type { RoleName } from "@prisma/client";
import { prisma } from "@/lib/db";
import { getAppConfig } from "@/lib/config";

export const SESSION_COOKIE_NAME = "lfd_session";

export interface AuthenticatedUser {
  id: string;
  email: string;
  fullName: string;
  roles: RoleName[];
  accountStatus: string;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, originalHex] = parts;
  if (!salt || !originalHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const original = Buffer.from(originalHex, "hex");
  if (derived.length !== original.length) return false;
  return crypto.timingSafeEqual(derived, original);
}

function getSecretKey(): Uint8Array {
  const { sessionSecret } = getAppConfig();
  if (!sessionSecret || sessionSecret.length < 16) {
    throw new Error("AUTH_SESSION_SECRET must be configured with at least 16 characters.");
  }
  return new TextEncoder().encode(sessionSecret);
}

export async function signSessionToken(payload: {
  userId: string;
  email: string;
  roles: RoleName[];
}): Promise<string> {
  return new SignJWT({
    email: payload.email,
    roles: payload.roles,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.userId)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecretKey());
}

export async function verifySessionToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (!payload.sub) return null;
    return {
      userId: payload.sub,
      email: String(payload.email ?? ""),
      roles: Array.isArray(payload.roles) ? (payload.roles as RoleName[]) : [],
    };
  } catch {
    return null;
  }
}

export async function setSessionCookie(token: string) {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function getCurrentUser(): Promise<AuthenticatedUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const parsed = await verifySessionToken(token);
  if (!parsed) return null;

  const user = await prisma.user.findUnique({
    where: { id: parsed.userId },
    select: {
      id: true,
      email: true,
      fullName: true,
      accountStatus: true,
      userRoles: {
        where: { approvalStatus: "APPROVED" },
        select: { role: { select: { name: true } } },
      },
    },
  });

  if (!user || user.accountStatus === "SUSPENDED") {
    return null;
  }

  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    accountStatus: user.accountStatus,
    roles: user.userRoles.map((ur) => ur.role.name),
  };
}

export function hasAnyRole(user: AuthenticatedUser | null, allowed: RoleName[]): boolean {
  if (!user) return false;
  return user.roles.some((r) => allowed.includes(r));
}

export function isStaffOrAdmin(user: AuthenticatedUser | null): boolean {
  return hasAnyRole(user, ["SECURITY_STAFF", "ADMIN"]);
}
