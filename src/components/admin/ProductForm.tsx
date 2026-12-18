"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Upload, Sparkles, Eye, Save, Send, Plus, Trash2 } from "lucide-react";

interface ProductImageInput {
  mediaAssetId?: string | null;
  url: string;
  altText: string;
  isPrimary: boolean;
  isIllustrative: boolean;
}

export function ProductForm({ productId }: { productId?: string }) {
  const router = useRouter();
  const [categories, setCategories] = useState<Array<{ id: string; name: string }>>([]);
  const [name, setName] = useState("");
  const [productCode, setProductCode] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [description, setDescription] = useState("");
  const [material, setMaterial] = useState("");
  const [applications, setApplications] = useState("");
  const [featured, setFeatured] = useState(false);
  const [specRows, setSpecRows] = useState<Array<{ key: string; value: string }>>([
    { key: "Tolerance", value: "" },
    { key: "Finish", value: "" }
  ]);
  const [images, setImages] = useState<ProductImageInput[]>([]);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/categories")
      .then((r) => r.json())
      .then((d) => {
        const list = d.categories || [];
        setCategories(list);
        if (!productId && list[0]) setCategoryId(list[0].id);
      });

    if (productId) {
      fetch(`/api/admin/products/${productId}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (!d?.product) return;
          const p = d.product;
          setName(p.name);
          setProductCode(p.productCode);
          setCategoryId(p.categoryId);
          setShortDescription(p.shortDescription);
          setDescription(p.description);
          setMaterial(p.material || "");
          setApplications(p.applications || "");
          setFeatured(Boolean(p.featured));
          const entries = Object.entries((p.specifications || {}) as Record<string, string>);
          if (entries.length) {
            setSpecRows(entries.map(([key, value]) => ({ key, value })));
          }
          setImages(p.images || []);
        });
    }
  }, [productId]);

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const fd = new FormData();
    Array.from(files).forEach((f) => fd.append("files", f));
    fd.append("folder", "products");
    fd.append("category", "Product Photography");

    const res = await fetch("/api/admin/media", { method: "POST", body: fd });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Image upload failed.");
      return;
    }
    const uploaded: ProductImageInput[] = (data.assets || []).map(
      (a: { id: string; url: string; title: string }, idx: number) => ({
        mediaAssetId: a.id,
        url: a.url,
        altText: a.title,
        isPrimary: images.length === 0 && idx === 0,
        isIllustrative: false
      })
    );
    setImages((prev) => [...prev, ...uploaded]);
  }

  async function saveProduct(status: "DRAFT" | "PUBLISHED") {
    setSaving(true);
    setError(null);
    const specifications: Record<string, string> = {};
    for (const row of specRows) {
      if (row.key.trim() && row.value.trim()) {
        specifications[row.key.trim()] = row.value.trim();
      }
    }

    const payload = {
      name,
      productCode,
      categoryId,
      shortDescription,
      description,
      specifications,
      material,
      applications,
      status,
      featured,
      images
    };

    try {
      const res = await fetch(
        productId ? `/api/admin/products/${productId}` : "/api/admin/products",
        {
          method: productId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to save product.");
        return;
      }
      router.push("/admin/dashboard/products");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <label className="mb-1.5 block font-mono text-xs uppercase text-silver">
            Product Name *
          </label>
          <input value={name} onChange={(e) => setName(e.target.value)} className="input-industrial" required />
        </div>
        <div>
          <label className="mb-1.5 block font-mono text-xs uppercase text-silver">
            Product Code / ID *
          </label>
          <input value={productCode} onChange={(e) => setProductCode(e.target.value)} placeholder="e.g., PST-RLY-104" className="input-industrial" required />
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <label className="mb-1.5 block font-mono text-xs uppercase text-silver">
            Category *
          </label>
          <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="input-industrial">
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1.5 block font-mono text-xs uppercase text-silver">
            Material
          </label>
          <input value={material} onChange={(e) => setMaterial(e.target.value)} placeholder="e.g., SS 304 / Electrolytic Copper" className="input-industrial" />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block font-mono text-xs uppercase text-silver">
          Short Description (Catalogue Card) *
        </label>
        <input value={shortDescription} onChange={(e) => setShortDescription(e.target.value)} className="input-industrial" required />
      </div>

      <div>
        <label className="mb-1.5 block font-mono text-xs uppercase text-silver">
          Detailed Description *
        </label>
        <textarea rows={4} value={description} onChange={(e) => setDescription(e.target.value)} className="input-industrial" required />
      </div>

      <div>
        <label className="mb-1.5 block font-mono text-xs uppercase text-silver">
          Industrial Applications
        </label>
        <textarea rows={2} value={applications} onChange={(e) => setApplications(e.target.value)} className="input-industrial" />
      </div>

      {/* Technical Specifications Builder */}
      <div className="industrial-panel space-y-3 p-5">
        <div className="flex items-center justify-between">
          <h3 className="font-heading text-sm font-bold text-white">Technical Specifications</h3>
          <button
            type="button"
            onClick={() => setSpecRows((prev) => [...prev, { key: "", value: "" }])}
            className="inline-flex items-center gap-1 font-mono text-xs text-amberaccent"
          >
            <Plus className="h-3.5 w-3.5" /> Add Row
          </button>
        </div>
        {specRows.map((row, idx) => (
          <div key={idx} className="grid grid-cols-12 gap-2">
            <input
              value={row.key}
              onChange={(e) => {
                const next = [...specRows];
                next[idx].key = e.target.value;
                setSpecRows(next);
              }}
              placeholder="Specification Parameter"
              className="input-industrial col-span-5"
            />
            <input
              value={row.value}
              onChange={(e) => {
                const next = [...specRows];
                next[idx].value = e.target.value;
                setSpecRows(next);
              }}
              placeholder="Verified Value"
              className="input-industrial col-span-6"
            />
            <button
              type="button"
              onClick={() => setSpecRows((prev) => prev.filter((_, i) => i !== idx))}
              className="col-span-1 flex items-center justify-center rounded border border-silver/20 text-red-300 hover:bg-red-950"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>

      {/* Product Photographs (Upload + AI Generator link + Preview) */}
      <div className="industrial-panel space-y-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-heading text-sm font-bold text-white">Product Photographs</h3>
          <div className="flex flex-wrap gap-2">
            <label className="btn-secondary cursor-pointer px-3 py-2 text-xs">
              <Upload className="h-3.5 w-3.5" /> UPLOAD IMAGE
              <input type="file" accept="image/*" multiple onChange={handleFileUpload} className="hidden" />
            </label>
            <Link href="/admin/dashboard/ai-generator" className="btn-secondary px-3 py-2 text-xs">
              <Sparkles className="h-3.5 w-3.5 text-amberaccent" /> GENERATE IMAGE WITH AI
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {images.map((img, i) => (
            <div key={i} className="relative overflow-hidden rounded-lg border border-silver/20 bg-navy-deep">
              <img src={img.url} alt={img.altText} className="aspect-[4/3] w-full object-cover" />
              <div className="flex items-center justify-between p-2 text-[10px]">
                <button
                  type="button"
                  onClick={() => setPreviewUrl(img.url)}
                  className="inline-flex items-center gap-1 text-amberaccent"
                >
                  <Eye className="h-3 w-3" /> PREVIEW IMAGE
                </button>
                <button
                  type="button"
                  onClick={() => setImages((prev) => prev.filter((_, idx) => idx !== i))}
                  className="text-red-300"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm text-silver">
        <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} />
        Feature this component on the Homepage preview
      </label>

      {error && (
        <div className="rounded-md border border-red-500/40 bg-red-950/50 p-3 text-sm text-red-200">
          {error}
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          disabled={saving}
          onClick={() => saveProduct("DRAFT")}
          className="btn-secondary"
        >
          <Save className="h-4 w-4" /> SAVE DRAFT
        </button>
        <button
          type="button"
          disabled={saving}
          onClick={() => saveProduct("PUBLISHED")}
          className="btn-primary"
        >
          <Send className="h-4 w-4" /> PUBLISH PRODUCT
        </button>
      </div>

      {previewUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-6"
          onClick={() => setPreviewUrl(null)}
        >
          <img src={previewUrl} alt="Preview" className="max-h-[85vh] rounded-lg object-contain" />
        </div>
      )}
    </div>
  );
}
