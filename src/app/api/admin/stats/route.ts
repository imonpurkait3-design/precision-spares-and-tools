import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.authorized) return auth.response;

  const [
    totalProducts,
    publishedProducts,
    draftProducts,
    totalImages,
    totalEnquiries,
    pendingQuotes,
    categories,
    recentLogs
  ] = await Promise.all([
    prisma.product.count(),
    prisma.product.count({ where: { status: "PUBLISHED" } }),
    prisma.product.count({ where: { status: "DRAFT" } }),
    prisma.mediaAsset.count(),
    prisma.customerEnquiry.count(),
    prisma.quoteRequest.count({ where: { status: "PENDING" } }),
    prisma.productCategory.findMany({
      include: { _count: { select: { products: true } } },
      orderBy: { sortOrder: "asc" }
    }),
    prisma.adminActivityLog.findMany({
      include: { admin: { select: { name: true, email: true } } },
      orderBy: { createdAt: "desc" },
      take: 10
    })
  ]);

  return NextResponse.json({
    stats: {
      totalProducts,
      publishedProducts,
      draftProducts,
      totalImages,
      totalEnquiries,
      pendingQuotes
    },
    categoryDistribution: categories.map((c) => ({
      name: c.name,
      count: c._count.products
    })),
    recentLogs
  });
}
