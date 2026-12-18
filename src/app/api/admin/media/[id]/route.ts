import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { logAdminActivity, requireAdmin } from "@/lib/auth";
import { deleteFromStorage } from "@/lib/storage";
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
    folder?: string;
    altText?: string;
    assignToProductId?: string;
  };

  const asset = await prisma.mediaAsset.update({
    where: { id: params.id },
    data: {
      ...(body.title ? { title: body.title.trim() } : {}),
      ...(body.category ? { category: body.category.trim() } : {}),
      ...(body.folder ? { folder: body.folder.trim() } : {}),
      ...(body.altText !== undefined ? { altText: body.altText.trim() } : {})
    }
  });

  if (body.assignToProductId) {
    const existingCount = await prisma.productImage.count({
      where: { productId: body.assignToProductId }
    });
    await prisma.productImage.create({
      data: {
        productId: body.assignToProductId,
        mediaAssetId: asset.id,
        url: asset.url,
        altText: asset.altText || asset.title,
        isPrimary: existingCount === 0,
        isIllustrative: asset.isAiGenerated,
        sortOrder: existingCount
      }
    });
    revalidatePath("/products");
  }

  await logAdminActivity({
    adminId: auth.session.sub,
    action: "MEDIA_UPDATED",
    entityType: "MediaAsset",
    entityId: asset.id,
    ipAddress: getClientIp(request.headers)
  });

  return NextResponse.json({ asset });
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const auth = await requireAdmin(["SUPER_ADMIN", "ADMIN"]);
  if (!auth.authorized) return auth.response;

  const asset = await prisma.mediaAsset.findUnique({
    where: { id: params.id },
    include: { _count: { select: { productImages: true, galleryImages: true } } }
  });
  if (!asset) return NextResponse.json({ error: "Image not found." }, { status: 404 });

  if (asset._count.productImages > 0) {
    return NextResponse.json(
      {
        error: `Cannot delete image: it is currently referenced by ${asset._count.productImages} product(s). Detach it from those products first to prevent broken links.`
      },
      { status: 409 }
    );
  }

  await deleteFromStorage(asset.storageProvider, asset.storageKey);
  await prisma.mediaAsset.delete({ where: { id: params.id } });

  await logAdminActivity({
    adminId: auth.session.sub,
    action: "MEDIA_DELETED",
    entityType: "MediaAsset",
    entityId: params.id,
    details: { title: asset.title, provider: asset.storageProvider },
    ipAddress: getClientIp(request.headers)
  });

  revalidatePath("/gallery");
  return NextResponse.json({ success: true });
}
