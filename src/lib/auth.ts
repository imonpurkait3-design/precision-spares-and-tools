import crypto from "crypto";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import type { AdminRole } from "@prisma/client";
import { prisma } from "./prisma";

export const SESSION_COOKIE_NAME = "pst_admin_session";

export interface AdminSessionPayload {
  sub: string;
  email: string;
  name: string;
  role: AdminRole;
}

function getSecretKey(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error(
      "AUTH_SECRET environment variable must be configured with at least 32 characters."
    );
  }
  return new TextEncoder().encode(secret);
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const [, salt, hexHash] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(hexHash, "hex");
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export async function signSessionToken(payload: AdminSessionPayload): Promise<string> {
  const maxAge = Number(process.env.SESSION_MAX_AGE_SECONDS || 86400);
  return new SignJWT({
    email: payload.email,
    name: payload.name,
    role: payload.role
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(`${maxAge}s`)
    .sign(getSecretKey());
}

export async function verifySessionToken(
  token: string
): Promise<AdminSessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (!payload.sub || typeof payload.email !== "string") return null;
    return {
      sub: payload.sub,
      email: payload.email,
      name: String(payload.name || ""),
      role: (payload.role as AdminRole) || "ADMIN"
    };
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<AdminSessionPayload | null> {
  const cookieStore = cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  const session = await verifySessionToken(token);
  if (!session) return null;

  const user = await prisma.adminUser.findUnique({
    where: { id: session.sub },
    select: { id: true, email: true, name: true, role: true, isActive: true }
  });
  if (!user || !user.isActive) return null;
  return { sub: user.id, email: user.email, name: user.name, role: user.role };
}

export async function requireAdmin(
  allowedRoles: AdminRole[] = ["SUPER_ADMIN", "ADMIN", "EDITOR"]
): Promise<
  | { authorized: true; session: AdminSessionPayload }
  | { authorized: false; response: NextResponse }
> {
  const session = await getAdminSession();
  if (!session) {
    return {
      authorized: false,
      response: NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      )
    };
  }
  if (!allowedRoles.includes(session.role)) {
    return {
      authorized: false,
      response: NextResponse.json(
        { error: "Insufficient permissions for this operation." },
        { status: 403 }
      )
    };
  }
  return { authorized: true, session };
}

export function setSessionCookie(response: NextResponse, token: string) {
  const maxAge = Number(process.env.SESSION_MAX_AGE_SECONDS || 86400);
  response.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge
  });
}

export function clearSessionCookie(response: NextResponse) {
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0
  });
}

export async function logAdminActivity(params: {
  adminId?: string;
  action: string;
  entityType: string;
  entityId?: string;
  details?: Record<string, unknown>;
  ipAddress?: string;
}) {
  try {
    await prisma.adminActivityLog.create({
      data: {
        adminId: params.adminId,
        action: params.action,
        entityType: params.entityType,
        entityId: params.entityId,
        details: params.details as object | undefined,
        ipAddress: params.ipAddress
      }
    });
  } catch (err) {
    console.error("Failed to write admin activity log:", err);
  }
}
