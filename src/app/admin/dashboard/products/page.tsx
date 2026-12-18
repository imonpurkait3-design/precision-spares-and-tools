"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { PlusSquare, Search, Trash2, Edit, Eye, EyeOff } from "lucide-react";

interface AdminProduct {
  id: string;
  name: string;
  slug: string;
  productCode: string;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  category: { id: string; name: string };
  images: Array<{ url: string }>;
}

export default function ManageProductsPage() {
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [categories, setCategories] = useState<Array<{ id: string; name: string }>>([]);
  const [q, setQ] = useState("");
  const [categoryId, setCategoryId] = useState("");

  const load = useCallback(async () => {
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (categoryId) params.set("categoryId", categoryId);
    const res = await fetch(`/api/admin/products?${params.toString()}`);
    if (res.ok) {
      const data = await res.json();
      setProducts(data.products || []);
    }
  }, [q, categoryId]);

  useEffect(() => {
    fetch("/api/admin/categories")
      .then((r) => r.json())
      .then((d) => setCategories(d.categories || []));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function togglePublish(p: AdminProduct) {
    const nextStatus = p.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
    const res = await fetch(`/api/admin/products/${p.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus })
    });
    if (res.ok) load();
  }

  async function handleDelete(p: AdminProduct) {
    if (!confirm(`Safely delete "${p.name}" (${p.productCode})? Underlying library images remain intact.`)) {
      return;
    }
    const res = await fetch(`/api/admin/products/${p.id}`, { method: "DELETE" });
    if (res.ok) load();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase text-amberaccent">CATALOGUE CMS</p>
          <h1 className="font-heading text-2xl font-bold text-white">Manage Products</h1>
        </div>
        <Link href="/admin/dashboard/products/new" className="btn-primary text-xs">
          <PlusSquare className="h-4 w-4" /> ADD NEW PRODUCT
        </Link>
      </div>

      <div className="industrial-panel flex flex-wrap gap-3 p-4">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-silver/50" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search products by name or code..."
            className="input-industrial pl-9"
          />
        </div>
        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className="input-industrial w-auto"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div className="industrial-panel overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-silver/15 font-mono text-xs uppercase text-silver/70">
            <tr>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-silver/10">
            {products.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-silver/60">
                  No products found. Click &ldquo;Add New Product&rdquo; to publish your first component.
                </td>
              </tr>
            ) : (
              products.map((p) => (
                <tr key={p.id} className="hover:bg-navy-light/40">
                  <td className="flex items-center gap-3 px-4 py-3">
                    <img
                      src={p.images[0]?.url || "/images/mechanical-components.webp"}
                      alt={p.name}
                      className="h-10 w-12 rounded object-cover"
                    />
                    <span className="font-medium text-white">{p.name}</span>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-amberaccent">{p.productCode}</td>
                  <td className="px-4 py-3 text-silver">{p.category.name}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] ${
                        p.status === "PUBLISHED"
                          ? "bg-emerald-950 text-emerald-300"
                          : "bg-amber-950 text-amber-300"
                      }`}
                    >
                      {p.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => togglePublish(p)}
                        title={p.status === "PUBLISHED" ? "Unpublish" : "Publish"}
                        className="rounded border border-silver/20 p-1.5 text-silver hover:border-amberaccent hover:text-amberaccent"
                      >
                        {p.status === "PUBLISHED" ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                      <Link
                        href={`/admin/dashboard/products/${p.id}/edit`}
                        className="rounded border border-silver/20 p-1.5 text-silver hover:border-white hover:text-white"
                      >
                        <Edit className="h-4 w-4" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDelete(p)}
                        className="rounded border border-red-500/30 p-1.5 text-red-300 hover:bg-red-950"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
