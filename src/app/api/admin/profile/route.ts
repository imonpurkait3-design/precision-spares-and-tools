import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword, logAdminActivity, requireAdmin, verifyPassword } from "@/lib/auth";
import { getClientIp } from "@/lib/utils";

export async function PATCH(request: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.authorized) return auth.response;

  const body = (await request.json().catch(() => ({}))) as {
    name?: string;
    currentPassword?: string;
    newPassword?: string;
  };

  const admin = await prisma.adminUser.findUnique({ where: { id: auth.session.sub } });
  if (!admin) return NextResponse.json({ error: "Account not found." }, { status: 404 });

  const updateData: { name?: string; passwordHash?: string } = {};
  if (body.name && body.name.trim().length >= 2) {
    updateData.name = body.name.trim();
  }

  if (body.newPassword) {
    if (!body.currentPassword || !verifyPassword(body.currentPassword, admin.passwordHash)) {
      return NextResponse.json({ error: "Current password is incorrect." }, { status: 400 });
    }
    if (body.newPassword.length < 12) {
      return NextResponse.json(
        { error: "New password must be at least 12 characters long." },
        { status: 400 }
      );
    }
    updateData.passwordHash = hashPassword(body.newPassword);
  }

  const updated = await prisma.adminUser.update({
    where: { id: admin.id },
    data: updateData,
    select: { id: true, name: true, email: true, role: true }
  });

  await logAdminActivity({
    adminId: admin.id,
    action: "PROFILE_UPDATED",
    entityType: "AdminUser",
    entityId: admin.id,
    ipAddress: getClientIp(request.headers)
  });

  return NextResponse.json({ admin: updated });
}
