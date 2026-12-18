import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { logAdminActivity, requireAdmin } from "@/lib/auth";
import { productSchema } from "@/lib/validators";
import { getClientIp, slugify } from "@/lib/utils";

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  const auth = await requireAdmin();
  if (!auth.authorized) return auth.response;

  const product = await prisma.product.findUnique({
    where: { id: params.id },
    include: { category: true, images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] } }
  });
  if (!product) return NextResponse.json({ error: "Product not found." }, { status: 404 });
  return NextResponse.json({ product });
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const auth = await requireAdmin(["SUPER_ADMIN", "ADMIN", "EDITOR"]);
  if (!auth.authorized) return auth.response;

  const existing = await prisma.product.findUnique({ where: { id: params.id } });
  if (!existing) return NextResponse.json({ error: "Product not found." }, { status: 404 });

  const body = await request.json().catch(() => null);

  // Quick status-only toggle (publish / unpublish)
  if (body && Object.keys(body).length === 1 && typeof body.status === "string") {
    const updated = await prisma.product.update({
      where: { id: params.id },
      data: {
        status: body.status,
        publishedAt: body.status === "PUBLISHED" ? existing.publishedAt || new Date() : existing.publishedAt
      }
    });
    await logAdminActivity({
      adminId: auth.session.sub,
      action: `PRODUCT_${body.status}`,
      entityType: "Product",
      entityId: updated.id,
      ipAddress: getClientIp(request.headers)
    });
    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${updated.slug}`);
    return NextResponse.json({ product: updated });
  }

  const parsed = productSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid product data.", details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const newSlug = slugify(`${data.name}-${data.productCode}`);

  const updated = await prisma.$transaction(async (tx) => {
    await tx.productImage.deleteMany({ where: { productId: params.id } });
    return tx.product.update({
      where: { id: params.id },
      data: {
        name: data.name,
        slug: newSlug,
        productCode: data.productCode.toUpperCase(),
        categoryId: data.categoryId,
        shortDescription: data.shortDescription,
        description: data.description,
        specifications: data.specifications,
        material: data.material || null,
        applications: data.applications || null,
        status: data.status,
        featured: data.featured,
        metaTitle: data.metaTitle || null,
        metaDescription: data.metaDescription || null,
        publishedAt:
          data.status === "PUBLISHED" ? existing.publishedAt || new Date() : existing.publishedAt,
        images: {
          create: data.images.map((img, idx) => ({
            mediaAssetId: img.mediaAssetId || null,
            url: img.url,
            altText: img.altText || data.name,
            isPrimary: idx === 0 ? true : img.isPrimary,
            isIllustrative: img.isIllustrative,
            sortOrder: idx
          }))
        }
      },
      include: { category: true, images: true }
    });
  });

  await logAdminActivity({
    adminId: auth.session.sub,
    action: "PRODUCT_UPDATED",
    entityType: "Product",
    entityId: updated.id,
    details: { name: updated.name, status: updated.status },
    ipAddress: getClientIp(request.headers)
  });

  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath(`/products/${existing.slug}`);
  revalidatePath(`/products/${updated.slug}`);

  return NextResponse.json({ product: updated });
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const auth = await requireAdmin(["SUPER_ADMIN", "ADMIN"]);
  if (!auth.authorized) return auth.response;

  const existing = await prisma.product.findUnique({ where: { id: params.id } });
  if (!existing) return NextResponse.json({ error: "Product not found." }, { status: 404 });

  // ProductImage rows cascade-delete; underlying MediaAsset records remain safely in Image Library
  await prisma.product.delete({ where: { id: params.id } });

  await logAdminActivity({
    adminId: auth.session.sub,
    action: "PRODUCT_DELETED",
    entityType: "Product",
    entityId: params.id,
    details: { name: existing.name, code: existing.productCode },
    ipAddress: getClientIp(request.headers)
  });

  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath(`/products/${existing.slug}`);

  return NextResponse.json({ success: true });
}
