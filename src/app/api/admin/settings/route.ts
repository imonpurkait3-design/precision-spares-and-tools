import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { logAdminActivity, requireAdmin } from "@/lib/auth";
import { websiteSettingsSchema } from "@/lib/validators";
import { getClientIp } from "@/lib/utils";

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.authorized) return auth.response;

  const settings = await prisma.websiteSetting.findUnique({ where: { id: "default" } });
  return NextResponse.json({ settings });
}

export async function PUT(request: NextRequest) {
  const auth = await requireAdmin(["SUPER_ADMIN", "ADMIN"]);
  if (!auth.authorized) return auth.response;

  const body = await request.json().catch(() => null);
  const parsed = websiteSettingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid settings.", details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const settings = await prisma.websiteSetting.upsert({
    where: { id: "default" },
    update: {
      ...data,
      businessEmail: data.businessEmail || null
    },
    create: {
      id: "default",
      ...data,
      businessEmail: data.businessEmail || null
    }
  });

  await logAdminActivity({
    adminId: auth.session.sub,
    action: "SETTINGS_UPDATED",
    entityType: "WebsiteSetting",
    entityId: "default",
    ipAddress: getClientIp(request.headers)
  });

  revalidatePath("/", "layout");
  revalidatePath("/contact");
  revalidatePath("/about");
  revalidatePath("/industries");

  return NextResponse.json({ settings });
}
