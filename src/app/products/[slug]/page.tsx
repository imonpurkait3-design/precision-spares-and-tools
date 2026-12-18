import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, FileText } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { PublicShell } from "@/components/layout/PublicShell";
import { ProductImageZoom } from "@/components/products/ProductImageZoom";

export async function generateMetadata({
  params
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const product = await prisma.product
    .findFirst({
      where: { slug: params.slug, status: "PUBLISHED" },
      include: { category: true }
    })
    .catch(() => null);

  if (!product) return { title: "Product Not Found" };

  return {
    title: product.metaTitle || `${product.name} (${product.productCode})`,
    description: product.metaDescription || product.shortDescription
  };
}

export default async function ProductDetailPage({
  params
}: {
  params: { slug: string };
}) {
  const product = await prisma.product
    .findFirst({
      where: { slug: params.slug, status: "PUBLISHED" },
      include: {
        category: true,
        images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] }
      }
    })
    .catch(() => null);

  if (!product) notFound();

  const related = await prisma.product
    .findMany({
      where: {
        status: "PUBLISHED",
        categoryId: product.categoryId,
        id: { not: product.id }
      },
      include: {
        category: { select: { name: true } },
        images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }], take: 1 }
      },
      take: 3
    })
    .catch(() => []);

  const specs = (product.specifications as Record<string, string>) || {};
  const specEntries = Object.entries(specs);

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: product.productCode,
    description: product.shortDescription,
    category: product.category.name,
    material: product.material || undefined,
    brand: { "@type": "Brand", name: "Precision Spares and Tools" }
  };

  return (
    <PublicShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />

      <div className="mx-auto max-w-7xl px-4 pb-20 pt-28 sm:px-6 lg:px-8">
        <Link
          href="/products"
          className="inline-flex items-center gap-2 font-mono text-xs uppercase text-silver hover:text-amberaccent"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Product Catalogue
        </Link>

        <div className="mt-8 grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <ProductImageZoom images={product.images} productName={product.name} />
          </div>

          <div className="space-y-6 lg:col-span-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="tech-badge">{product.category.name}</span>
              <span className="rounded bg-amberaccent/15 px-2.5 py-1 font-mono text-xs font-semibold text-amberaccent">
                ID: {product.productCode}
              </span>
            </div>

            <h1 className="font-heading text-3xl font-bold text-white sm:text-4xl">
              {product.name}
            </h1>

            <p className="text-base leading-relaxed text-silver-light">
              {product.description}
            </p>

            {product.material && (
              <div className="rounded-lg border border-silver/15 bg-graphite p-4">
                <p className="font-mono text-xs uppercase text-silver/60">Material</p>
                <p className="mt-1 text-sm font-medium text-white">{product.material}</p>
              </div>
            )}

            {product.applications && (
              <div className="rounded-lg border border-silver/15 bg-graphite p-4">
                <p className="font-mono text-xs uppercase text-silver/60">
                  Industrial Applications
                </p>
                <p className="mt-1 text-sm text-silver-light">{product.applications}</p>
              </div>
            )}

            {specEntries.length > 0 && (
              <div>
                <h2 className="mb-3 font-heading text-lg font-bold text-white">
                  Technical Specifications
                </h2>
                <div className="overflow-hidden rounded-lg border border-silver/15">
                  <table className="w-full text-left text-sm">
                    <tbody className="divide-y divide-silver/10">
                      {specEntries.map(([key, val]) => (
                        <tr key={key} className="bg-graphite/80">
                          <th className="w-2/5 px-4 py-3 font-mono text-xs uppercase text-silver">
                            {key}
                          </th>
                          <td className="px-4 py-3 text-white">{val}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-4 pt-2">
              <Link
                href={`/request-quote?product=${encodeURIComponent(product.name)}&productId=${product.id}`}
                className="btn-primary"
              >
                <FileText className="h-4 w-4" />
                REQUEST A QUOTE FOR THIS COMPONENT
              </Link>
              <Link href="/contact" className="btn-secondary">
                TECHNICAL ENQUIRY
              </Link>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <div className="mt-20 border-t border-silver/15 pt-14">
            <h2 className="font-heading text-2xl font-bold text-white">Related Components</h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((rel) => (
                <Link
                  key={rel.id}
                  href={`/products/${rel.slug}`}
                  className="group overflow-hidden rounded-xl border border-silver/15 bg-graphite transition hover:border-amberaccent/60"
                >
                  <img
                    src={rel.images[0]?.url || "/images/mechanical-components.webp"}
                    alt={rel.name}
                    className="aspect-[4/3] w-full object-cover"
                  />
                  <div className="p-4">
                    <p className="font-mono text-[11px] text-amberaccent">{rel.productCode}</p>
                    <h3 className="mt-1 font-heading text-base font-bold text-white group-hover:text-amberaccent">
                      {rel.name}
                    </h3>
                    <span className="mt-3 inline-flex items-center gap-1 text-xs text-silver">
                      View Details <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </PublicShell>
  );
}
