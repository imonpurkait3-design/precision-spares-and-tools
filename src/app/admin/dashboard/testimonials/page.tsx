"use client";

import { useEffect, useState } from "react";
import { Trash2, Plus } from "lucide-react";

export default function AdminTestimonialsPage() {
  const [items, setItems] = useState<Array<{ id: string; clientName: string; companyName: string; quote: string; status: string }>>([]);
  const [clientName, setClientName] = useState("");
  const [designation, setDesignation] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [sector, setSector] = useState("Indian Railways");
  const [quote, setQuote] = useState("");

  async function load() {
    const res = await fetch("/api/admin/testimonials");
    if (res.ok) setItems((await res.json()).items || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/testimonials", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ clientName, designation, companyName, sector, quote, status: "PUBLISHED" })
    });
    if (res.ok) {
      setClientName("");
      setDesignation("");
      setCompanyName("");
      setQuote("");
      load();
    }
  }

  async function remove(id: string) {
    if (!confirm("Delete this testimonial?")) return;
    await fetch(`/api/admin/testimonials/${id}`, { method: "DELETE" });
    load();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-white">Testimonials Management</h1>
        <p className="text-xs text-silver/70">Add only genuine, verified client testimonials.</p>
      </div>

      <form onSubmit={handleAdd} className="industrial-panel grid gap-4 p-5 md:grid-cols-2">
        <input required value={clientName} onChange={(e) => setClientName(e.target.value)} placeholder="Verified Client Name *" className="input-industrial" />
        <input value={designation} onChange={(e) => setDesignation(e.target.value)} placeholder="Designation" className="input-industrial" />
        <input required value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="Organization Name *" className="input-industrial" />
        <input value={sector} onChange={(e) => setSector(e.target.value)} placeholder="Sector" className="input-industrial" />
        <textarea required rows={3} value={quote} onChange={(e) => setQuote(e.target.value)} placeholder="Verified client feedback *" className="input-industrial md:col-span-2" />
        <div className="md:col-span-2">
          <button type="submit" className="btn-primary text-xs">
            <Plus className="h-4 w-4" /> PUBLISH TESTIMONIAL
          </button>
        </div>
      </form>

      <div className="space-y-3">
        {items.map((t) => (
          <div key={t.id} className="industrial-panel flex items-start justify-between gap-4 p-4">
            <div>
              <p className="text-sm text-white">&ldquo;{t.quote}&rdquo;</p>
              <p className="mt-1 font-mono text-xs text-amberaccent">
                {t.clientName} — {t.companyName} ({t.status})
              </p>
            </div>
            <button type="button" onClick={() => remove(t.id)} className="text-red-300">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
