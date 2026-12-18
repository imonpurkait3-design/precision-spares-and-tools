import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { logAdminActivity, requireAdmin } from "@/lib/auth";
import { productSchema } from "@/lib/validators";
import { getClientIp, slugify } from "@/lib/utils";

export async function GET(request: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.authorized) return auth.response;

  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim() || "";
  const categoryId = searchParams.get("categoryId")?.trim() || "";
  const status = searchParams.get("status")?.trim() || "";

  const products = await prisma.product.findMany({
    where: {
      ...(categoryId ? { categoryId } : {}),
      ...(status ? { status: status as "DRAFT" | "PUBLISHED" | "ARCHIVED" } : {}),
      ...(q
        ? {
            OR: [
              { name: { contains: q, mode: "insensitive" } },
              { productCode: { contains: q, mode: "insensitive" } }
            ]
          }
        : {})
    },
    include: {
      category: { select: { id: true, name: true, slug: true } },
      images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] }
    },
    orderBy: { updatedAt: "desc" }
  });

  return NextResponse.json({ products });
}

export async function POST(request: NextRequest) {
  const auth = await requireAdmin(["SUPER_ADMIN", "ADMIN", "EDITOR"]);
  if (!auth.authorized) return auth.response;

  const body = await request.json().catch(() => null);
  const parsed = productSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid product data.", details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const baseSlug = slugify(`${data.name}-${data.productCode}`);

  const product = await prisma.product.create({
    data: {
      name: data.name,
      slug: baseSlug,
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
      publishedAt: data.status === "PUBLISHED" ? new Date() : null,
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

  await logAdminActivity({
    adminId: auth.session.sub,
    action: "PRODUCT_CREATED",
    entityType: "Product",
    entityId: product.id,
    details: { name: product.name, code: product.productCode, status: product.status },
    ipAddress: getClientIp(request.headers)
  });

  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath(`/products/${product.slug}`);

  return NextResponse.json({ product }, { status: 201 });
}
