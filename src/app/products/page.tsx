import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { PublicShell } from "@/components/layout/PublicShell";
import { ProductCatalogueClient } from "@/components/products/ProductCatalogueClient";

export const metadata: Metadata = {
  title: "Products Catalogue",
  description:
    "Explore precision-engineered electrical components, mechanical components, railway spares, metro rail components, and industrial tools."
};

export const revalidate = 60;

export default async function ProductsPage() {
  let categories: Array<{
    id: string;
    name: string;
    slug: string;
    _count: { products: number };
  }> = [];
  let products: Array<{
    id: string;
    name: string;
    slug: string;
    productCode: string;
    shortDescription: string;
    material: string | null;
    category: { id: string; name: string; slug: string };
    images: Array<{ url: string; altText: string; isIllustrative: boolean }>;
  }> = [];

  try {
    [categories, products] = await Promise.all([
      prisma.productCategory.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
        include: { _count: { select: { products: { where: { status: "PUBLISHED" } } } } }
      }),
      prisma.product.findMany({
        where: { status: "PUBLISHED" },
        include: {
          category: { select: { id: true, name: true, slug: true } },
          images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] }
        },
        orderBy: { createdAt: "desc" },
        take: 12
      })
    ]);
  } catch {
    // Graceful fallback
  }

  return (
    <PublicShell>
      <section className="border-b border-silver/15 bg-navy-deep pb-14 pt-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="tech-badge">PRODUCT CATALOGUE</span>
          <h1 className="mt-4 font-heading text-4xl font-bold text-white sm:text-5xl">
            PRECISION COMPONENTS &amp; INDUSTRIAL SPARES
          </h1>
          <p className="mt-4 max-w-3xl text-base text-silver">
            Browse our database-connected catalogue of electrical components, mechanical
            assemblies, railway spares, metro rail components, and custom-engineered parts.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <ProductCatalogueClient
          initialCategories={categories}
          initialProducts={products}
        />
      </section>
    </PublicShell>
  );
}
