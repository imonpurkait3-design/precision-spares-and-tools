import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { logAdminActivity, requireAdmin } from "@/lib/auth";
import { getClientIp } from "@/lib/utils";

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const auth = await requireAdmin(["SUPER_ADMIN", "ADMIN", "EDITOR"]);
  if (!auth.authorized) return auth.response;

  const body = (await request.json().catch(() => ({}))) as {
    title?: string;
    category?: string;
    status?: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  };

  const item = await prisma.galleryImage.update({
    where: { id: params.id },
    data: {
      ...(body.title ? { title: body.title.trim() } : {}),
      ...(body.category ? { category: body.category.trim() } : {}),
      ...(body.status ? { status: body.status } : {})
    }
  });

  revalidatePath("/");
  revalidatePath("/gallery");
  return NextResponse.json({ item });
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const auth = await requireAdmin(["SUPER_ADMIN", "ADMIN"]);
  if (!auth.authorized) return auth.response;

  await prisma.galleryImage.delete({ where: { id: params.id } });
  await logAdminActivity({
    adminId: auth.session.sub,
    action: "GALLERY_ITEM_DELETED",
    entityType: "GalleryImage",
    entityId: params.id,
    ipAddress: getClientIp(request.headers)
  });

  revalidatePath("/");
  revalidatePath("/gallery");
  return NextResponse.json({ success: true });
}
