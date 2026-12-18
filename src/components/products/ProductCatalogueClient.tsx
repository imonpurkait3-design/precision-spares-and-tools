"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Search, SlidersHorizontal, ArrowRight, FileText } from "lucide-react";

interface Category {
  id: string;
  name: string;
  slug: string;
  _count?: { products: number };
}

interface ProductItem {
  id: string;
  name: string;
  slug: string;
  productCode: string;
  shortDescription: string;
  material: string | null;
  category: { id: string; name: string; slug: string };
  images: Array<{ url: string; altText: string; isIllustrative: boolean }>;
}

export function ProductCatalogueClient({
  initialCategories,
  initialProducts
}: {
  initialCategories: Category[];
  initialProducts: ProductItem[];
}) {
  const [products, setProducts] = useState<ProductItem[]>(initialProducts);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "12",
        sort
      });
      if (search.trim()) params.set("q", search.trim());
      if (category) params.set("category", category);

      const res = await fetch(`/api/products?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setProducts(data.items || []);
        setTotalPages(data.pagination?.totalPages || 1);
      }
    } finally {
      setLoading(false);
    }
  }, [search, category, sort, page]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchProducts();
    }, 250);
    return () => clearTimeout(timer);
  }, [fetchProducts]);

  return (
    <div className="space-y-8">
      {/* Search & Filter Bar */}
      <div className="industrial-panel flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-silver/60" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by product name, product code, or material..."
            className="input-industrial pl-10"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-amberaccent" />
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              aria-label="Sort products"
              className="input-industrial w-auto py-2.5"
            >
              <option value="newest">Newest First</option>
              <option value="name_asc">Name (A–Z)</option>
              <option value="name_desc">Name (Z–A)</option>
              <option value="code_asc">Product Code</option>
            </select>
          </div>
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            setCategory("");
            setPage(1);
          }}
          className={`rounded-full border px-4 py-2 text-xs font-semibold tracking-wider transition ${
            category === ""
              ? "border-amberaccent bg-amberaccent text-navy"
              : "border-silver/20 bg-navy-light/50 text-silver hover:border-silver/50"
          }`}
        >
          ALL CATEGORIES
        </button>
        {initialCategories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => {
              setCategory(cat.slug);
              setPage(1);
            }}
            className={`rounded-full border px-4 py-2 text-xs font-semibold tracking-wider transition ${
              category === cat.slug
                ? "border-amberaccent bg-amberaccent text-navy"
                : "border-silver/20 bg-navy-light/50 text-silver hover:border-silver/50"
            }`}
          >
            {cat.name.toUpperCase()}
          </button>
        ))}
      </div>

      <p className="font-mono text-xs text-silver/60">
        Note: Initial product categories are organizational. Published products reflect live
        catalogue records managed by Precision Spares and Tools.
      </p>

      {/* Product Grid */}
      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-96 animate-pulse rounded-xl border border-silver/10 bg-graphite/60"
            />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="industrial-panel p-12 text-center">
          <p className="font-heading text-xl font-semibold text-white">
            No Published Products Match Your Criteria
          </p>
          <p className="mx-auto mt-3 max-w-xl text-sm text-silver/80">
            Our engineering team manufactures exact-specification electrical and mechanical
            components to order. Publish products via the Administrator Dashboard or submit
            a custom technical enquiry below.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link href="/request-quote" className="btn-primary">
              REQUEST A CUSTOM QUOTE
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => {
            const img = product.images[0];
            return (
              <article
                key={product.id}
                className="group flex flex-col overflow-hidden rounded-xl border border-silver/15 bg-graphite/90 transition-all duration-300 hover:border-amberaccent/60 hover:-translate-y-1"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-navy-deep">
                  <img
                    src={img?.url || "/images/mechanical-components.webp"}
                    alt={img?.altText || product.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute left-3 top-3 rounded bg-navy/90 px-2.5 py-1 font-mono text-[11px] font-medium text-amberaccent backdrop-blur">
                    {product.productCode}
                  </span>
                  {img?.isIllustrative && (
                    <span className="absolute bottom-2 right-2 rounded bg-black/75 px-2 py-0.5 font-mono text-[10px] text-silver">
                      Illustrative Visual
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <span className="font-mono text-[11px] uppercase tracking-widest text-silver/65">
                    {product.category.name}
                  </span>
                  <h2 className="mt-1.5 font-heading text-lg font-bold text-white group-hover:text-amberaccent">
                    {product.name}
                  </h2>
                  <p className="mt-2 line-clamp-3 flex-1 text-sm text-silver/80">
                    {product.shortDescription}
                  </p>

                  <div className="mt-5 grid grid-cols-2 gap-2.5 border-t border-silver/10 pt-4">
                    <Link
                      href={`/products/${product.slug}`}
                      className="inline-flex items-center justify-center gap-1.5 rounded-md border border-silver/25 px-3 py-2 text-xs font-semibold uppercase tracking-wider text-white transition hover:border-amberaccent hover:text-amberaccent"
                    >
                      VIEW DETAILS
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <Link
                      href={`/request-quote?product=${encodeURIComponent(product.name)}&productId=${product.id}`}
                      className="inline-flex items-center justify-center gap-1.5 rounded-md bg-amberaccent px-3 py-2 text-xs font-bold uppercase tracking-wider text-navy transition hover:bg-amberaccent-hover"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      QUOTE
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="btn-secondary px-4 py-2 text-xs disabled:opacity-40"
          >
            Previous
          </button>
          <span className="font-mono text-xs text-silver">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="btn-secondary px-4 py-2 text-xs disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
