import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  logAdminActivity,
  setSessionCookie,
  signSessionToken,
  verifyPassword
} from "@/lib/auth";
import { loginSchema } from "@/lib/validators";
import { checkRateLimit } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/utils";

export async function POST(request: NextRequest) {
  const ip = getClientIp(request.headers);
  const rl = checkRateLimit(`admin-login:${ip}`, 10, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Too many login attempts. Try again in ${rl.retryAfterSeconds} seconds.` },
      { status: 429 }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please enter a valid email and password." },
      { status: 400 }
    );
  }

  const email = parsed.data.email.toLowerCase();
  const admin = await prisma.adminUser.findUnique({ where: { email } });

  if (!admin || !admin.isActive || !verifyPassword(parsed.data.password, admin.passwordHash)) {
    return NextResponse.json(
      { error: "Invalid email address or password." },
      { status: 401 }
    );
  }

  await prisma.adminUser.update({
    where: { id: admin.id },
    data: { lastLoginAt: new Date() }
  });

  const token = await signSessionToken({
    sub: admin.id,
    email: admin.email,
    name: admin.name,
    role: admin.role
  });

  await logAdminActivity({
    adminId: admin.id,
    action: "ADMIN_LOGIN",
    entityType: "AdminUser",
    entityId: admin.id,
    ipAddress: ip
  });

  const res = NextResponse.json({
    success: true,
    admin: { id: admin.id, name: admin.name, email: admin.email, role: admin.role }
  });
  setSessionCookie(res, token);
  return res;
}
