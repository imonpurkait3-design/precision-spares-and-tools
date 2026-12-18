"use client";

import { useEffect, useState } from "react";
import { Sparkles, RefreshCw, CheckCircle2, AlertTriangle, Upload } from "lucide-react";

export default function AiImageGeneratorPage() {
  const [status, setStatus] = useState<{ configured: boolean; message: string } | null>(null);
  const [products, setProducts] = useState<Array<{ id: string; name: string; productCode: string }>>([]);
  const [productName, setProductName] = useState("");
  const [productDescription, setProductDescription] = useState("");
  const [category, setCategory] = useState("Railway Spares");
  const [material, setMaterial] = useState("");
  const [customPrompt, setCustomPrompt] = useState("");
  const [assignToProductId, setAssignToProductId] = useState("");
  const [preview, setPreview] = useState<string | null>(null);
  const [finalPrompt, setFinalPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/ai-image").then((r) => r.json()).then(setStatus);
    fetch("/api/admin/products")
      .then((r) => r.json())
      .then((d) => setProducts(d.products || []));
  }, []);

  async function generate() {
    setLoading(true);
    setError(null);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/ai-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productName,
          productDescription,
          category,
          material,
          customPrompt
        })
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Generation failed.");
        return;
      }
      setPreview(data.previewDataUrl);
      setFinalPrompt(data.finalPrompt);
    } finally {
      setLoading(false);
    }
  }

  async function approveAndSave() {
    if (!preview) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/ai-image", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          previewDataUrl: preview,
          productName,
          category,
          finalPrompt,
          assignToProductId: assignToProductId || undefined
        })
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not save image.");
        return;
      }
      setMessage("Approved AI visual saved to Image Library" + (assignToProductId ? " and assigned to product." : "."));
    } finally {
      setLoading(false);
    }
  }

  async function handleManualFallbackUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("files", file);
    fd.append("folder", "products");
    fd.append("category", category);
    const res = await fetch("/api/admin/media", { method: "POST", body: fd });
    if (res.ok) {
      setMessage("Manual photograph uploaded to Image Library.");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-xs uppercase text-amberaccent">AI STUDIO ENGINE</p>
        <h1 className="font-heading text-2xl font-bold text-white">AI Product Image Generator</h1>
        <p className="mt-1 text-xs text-silver/75">
          AI-generated images are automatically tagged as illustrative unless verified against actual manufactured products.
        </p>
      </div>

      {status && !status.configured && (
        <div className="flex items-start gap-3 rounded-xl border border-amberaccent/40 bg-amberaccent/10 p-4 text-sm text-amber-100">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amberaccent" />
          <div>
            <p className="font-semibold">AI Provider Not Configured</p>
            <p className="mt-1 text-xs text-silver">{status.message}</p>
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="industrial-panel space-y-4 p-6 lg:col-span-6">
          <input value={productName} onChange={(e) => setProductName(e.target.value)} placeholder="1. Product Name *" className="input-industrial" />
          <textarea rows={2} value={productDescription} onChange={(e) => setProductDescription(e.target.value)} placeholder="2. Product Description" className="input-industrial" />
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="input-industrial">
            <option>Electrical Components</option>
            <option>Mechanical Components</option>
            <option>Railway Spares</option>
            <option>Metro Rail Components</option>
            <option>Industrial Tools</option>
            <option>Precision-Engineered Parts</option>
            <option>Custom-Engineered Components</option>
          </select>
          <input value={material} onChange={(e) => setMaterial(e.target.value)} placeholder="4. Material (e.g., Stainless Steel 316, Copper)" className="input-industrial" />
          <textarea rows={3} value={customPrompt} onChange={(e) => setCustomPrompt(e.target.value)} placeholder="5. Custom Studio Visual Prompt" className="input-industrial" />

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              disabled={loading || !productName || !status?.configured}
              onClick={generate}
              className="btn-primary text-xs disabled:opacity-40"
            >
              <Sparkles className="h-4 w-4" />
              {loading ? "GENERATING..." : "GENERATE IMAGE"}
            </button>
            <label className="btn-secondary cursor-pointer text-xs">
              <Upload className="h-4 w-4" /> MANUAL UPLOAD ALTERNATIVE
              <input type="file" accept="image/*" onChange={handleManualFallbackUpload} className="hidden" />
            </label>
          </div>

          {error && <p className="text-xs text-red-300">{error}</p>}
          {message && <p className="text-xs text-emerald-300">{message}</p>}
        </div>

        <div className="industrial-panel flex flex-col justify-between p-6 lg:col-span-6">
          <div>
            <h2 className="font-heading text-sm font-bold text-white">Preview &amp; Approval</h2>
            <div className="mt-4 flex aspect-[4/3] items-center justify-center overflow-hidden rounded-lg border border-silver/15 bg-navy-deep">
              {preview ? (
                <img src={preview} alt="AI preview" className="h-full w-full object-contain" />
              ) : (
                <p className="px-6 text-center text-xs text-silver/50">
                  Generated studio preview will appear here for inspection prior to saving.
                </p>
              )}
            </div>
          </div>

          {preview && (
            <div className="mt-4 space-y-3">
              <select
                value={assignToProductId}
                onChange={(e) => setAssignToProductId(e.target.value)}
                className="input-industrial"
              >
                <option value="">Save to Image Library only (optional: assign to product)</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    Assign to: {p.name} ({p.productCode})
                  </option>
                ))}
              </select>
              <div className="flex gap-3">
                <button type="button" onClick={generate} disabled={loading} className="btn-secondary flex-1 text-xs">
                  <RefreshCw className="h-4 w-4" /> REGENERATE
                </button>
                <button type="button" onClick={approveAndSave} disabled={loading} className="btn-primary flex-1 text-xs">
                  <CheckCircle2 className="h-4 w-4" /> APPROVE &amp; SAVE
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
