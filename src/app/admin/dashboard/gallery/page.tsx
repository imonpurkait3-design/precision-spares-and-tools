"use client";

import { useEffect, useState } from "react";
import { Trash2, Plus } from "lucide-react";

const CATEGORIES = [
  "Product Photography",
  "Electrical Components",
  "Mechanical Components",
  "Manufacturing Facility",
  "Industrial Machinery",
  "Quality Inspection",
  "Production Processes",
  "Finished Products"
];

export default function GalleryManagementPage() {
  const [items, setItems] = useState<Array<{ id: string; title: string; category: string; url: string; status: string }>>([]);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [url, setUrl] = useState("");
  const [caption, setCaption] = useState("");

  async function load() {
    const res = await fetch("/api/admin/gallery");
    if (res.ok) setItems((await res.json()).items || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/gallery", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, category, url, caption, status: "PUBLISHED" })
    });
    if (res.ok) {
      setTitle("");
      setUrl("");
      setCaption("");
      load();
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Remove this item from the public gallery?")) return;
    await fetch(`/api/admin/gallery/${id}`, { method: "DELETE" });
    load();
  }

  return (
    <div className="space-y-6">
      <h1 className="font-heading text-2xl font-bold text-white">Gallery Management</h1>

      <form onSubmit={handleAdd} className="industrial-panel grid gap-4 p-5 md:grid-cols-2">
        <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Photo / Video Title" className="input-industrial" />
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="input-industrial">
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <input required value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Image/Video URL (from Image Library or cloud)" className="input-industrial" />
        <input value={caption} onChange={(e) => setCaption(e.target.value)} placeholder="Optional caption" className="input-industrial" />
        <div className="md:col-span-2">
          <button type="submit" className="btn-primary text-xs">
            <Plus className="h-4 w-4" /> PUBLISH TO GALLERY
          </button>
        </div>
      </form>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <div key={item.id} className="industrial-panel overflow-hidden">
            <img src={item.url} alt={item.title} className="aspect-[4/3] w-full object-cover" />
            <div className="flex items-center justify-between p-3">
              <div>
                <p className="font-mono text-[10px] text-amberaccent">{item.category}</p>
                <p className="text-sm font-semibold text-white">{item.title}</p>
              </div>
              <button type="button" onClick={() => handleDelete(item.id)} className="text-red-300">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
