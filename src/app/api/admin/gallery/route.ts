import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { logAdminActivity, requireAdmin } from "@/lib/auth";
import { galleryItemSchema } from "@/lib/validators";
import { getClientIp } from "@/lib/utils";

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.authorized) return auth.response;

  const items = await prisma.galleryImage.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }]
  });
  return NextResponse.json({ items });
}

export async function POST(request: NextRequest) {
  const auth = await requireAdmin(["SUPER_ADMIN", "ADMIN", "EDITOR"]);
  if (!auth.authorized) return auth.response;

  const body = await request.json().catch(() => null);
  const parsed = galleryItemSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid gallery item.", details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const item = await prisma.galleryImage.create({
    data: {
      ...parsed.data,
      caption: parsed.data.caption || null,
      thumbnailUrl: parsed.data.thumbnailUrl || null,
      mediaAssetId: parsed.data.mediaAssetId || null
    }
  });

  await logAdminActivity({
    adminId: auth.session.sub,
    action: "GALLERY_ITEM_CREATED",
    entityType: "GalleryImage",
    entityId: item.id,
    ipAddress: getClientIp(request.headers)
  });

  revalidatePath("/");
  revalidatePath("/gallery");
  return NextResponse.json({ item }, { status: 201 });
}
