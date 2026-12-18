import { NextRequest, NextResponse } from "next/server";
import { clearSessionCookie, getAdminSession, logAdminActivity } from "@/lib/auth";
import { getClientIp } from "@/lib/utils";

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (session) {
    await logAdminActivity({
      adminId: session.sub,
      action: "ADMIN_LOGOUT",
      entityType: "AdminUser",
      entityId: session.sub,
      ipAddress: getClientIp(request.headers)
    });
  }
  const res = NextResponse.json({ success: true });
  clearSessionCookie(res);
  return res;
}
