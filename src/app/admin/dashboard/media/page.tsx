"use client";

import { useEffect, useState, useCallback } from "react";
import { Upload, Trash2, Edit2 } from "lucide-react";

interface MediaAssetDTO {
  id: string;
  title: string;
  url: string;
  folder: string;
  category: string;
  isAiGenerated: boolean;
  _count: { productImages: number; galleryImages: number };
}

export default function ImageLibraryPage() {
  const [assets, setAssets] = useState<MediaAssetDTO[]>([]);
  const [folder, setFolder] = useState("all");
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const res = await fetch(`/api/admin/media?folder=${encodeURIComponent(folder)}`);
    if (res.ok) {
      const data = await res.json();
      setAssets(data.assets || []);
    }
  }, [folder]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleMultiUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files?.length) return;
    setError(null);
    const fd = new FormData();
    Array.from(files).forEach((f) => fd.append("files", f));
    fd.append("folder", folder === "all" ? "general" : folder);
    fd.append("category", "Product Photography");
    const res = await fetch("/api/admin/media", { method: "POST", body: fd });
    const data = await res.json();
    if (!res.ok) setError(data.error || "Upload failed.");
    else load();
  }

  async function handleRename(asset: MediaAssetDTO) {
    const title = prompt("Enter new image title:", asset.title);
    if (!title) return;
    await fetch(`/api/admin/media/${asset.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title })
    });
    load();
  }

  async function handleDelete(asset: MediaAssetDTO) {
    if (!confirm(`Delete "${asset.title}" permanently from database and cloud storage?`)) return;
    setError(null);
    const res = await fetch(`/api/admin/media/${asset.id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) setError(data.error || "Unable to delete image.");
    else load();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase text-amberaccent">MEDIA REPOSITORY</p>
          <h1 className="font-heading text-2xl font-bold text-white">Image Library</h1>
        </div>
        <label className="btn-primary cursor-pointer text-xs">
          <Upload className="h-4 w-4" /> UPLOAD IMAGES (MULTI)
          <input type="file" accept="image/*" multiple onChange={handleMultiUpload} className="hidden" />
        </label>
      </div>

      <div className="flex flex-wrap gap-2">
        {["all", "products", "ai-products", "gallery", "general"].map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFolder(f)}
            className={`rounded-full border px-3.5 py-1.5 font-mono text-xs uppercase ${
              folder === f
                ? "border-amberaccent bg-amberaccent text-navy"
                : "border-silver/20 text-silver"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {error && (
        <div className="rounded-md border border-red-500/40 bg-red-950/50 p-3 text-sm text-red-200">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
        {assets.map((a) => (
          <div key={a.id} className="industrial-panel overflow-hidden">
            <img src={a.url} alt={a.title} className="aspect-[4/3] w-full object-cover" />
            <div className="space-y-2 p-3">
              <p className="truncate font-heading text-xs font-semibold text-white">{a.title}</p>
              <p className="font-mono text-[10px] text-silver/60">
                {a.folder} • Used in {a._count.productImages} product(s)
              </p>
              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={() => handleRename(a)}
                  className="inline-flex items-center gap-1 text-xs text-silver hover:text-white"
                >
                  <Edit2 className="h-3.5 w-3.5" /> Rename
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(a)}
                  className="inline-flex items-center gap-1 text-xs text-red-300 hover:text-red-200"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
