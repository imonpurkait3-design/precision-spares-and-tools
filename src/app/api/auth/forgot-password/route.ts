import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/utils";
import { sendAdminNotificationEmail } from "@/lib/email";

export async function POST(request: NextRequest) {
  const ip = getClientIp(request.headers);
  const rl = checkRateLimit(`forgot-pwd:${ip}`, 5, 30 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many password reset requests. Please try later." },
      { status: 429 }
    );
  }

  const body = (await request.json().catch(() => ({}))) as { email?: string };
  const email = (body.email || "").trim().toLowerCase();

  // Always return generic confirmation to prevent account enumeration
  const genericMessage =
    "If an active administrator account matches this email, password reset instructions have been dispatched via configured email service.";

  if (!email) {
    return NextResponse.json({ message: genericMessage });
  }

  const admin = await prisma.adminUser.findUnique({ where: { email } });
  if (admin && admin.isActive) {
    const rawToken = crypto.randomBytes(32).toString("hex");
    const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

    await prisma.passwordResetToken.create({
      data: { adminId: admin.id, tokenHash, expiresAt }
    });

    const resetUrl = `${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/admin/login?resetToken=${rawToken}`;
    await sendAdminNotificationEmail({
      to: admin.email,
      subject: "Precision Spares and Tools — Admin Password Reset",
      text: `Use this link within 60 minutes to reset your administrator password: ${resetUrl}`,
      html: `<p>A password reset was requested for your Precision Spares and Tools administrator account.</p><p><a href="${resetUrl}">Reset Password</a> (valid for 60 minutes).</p>`
    });
  }

  return NextResponse.json({ message: genericMessage });
}
