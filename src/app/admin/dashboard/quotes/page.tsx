"use client";

import { useEffect, useState } from "react";
import { Paperclip } from "lucide-react";

interface QuoteDTO {
  id: string;
  enquiryNumber: string;
  customerName: string;
  companyName: string;
  email: string;
  phone: string;
  productName: string;
  quantityRequired: string;
  technicalSpecifications: string;
  deliveryLocation: string;
  drawingUrl: string | null;
  drawingFileName: string | null;
  status: string;
  createdAt: string;
}

export default function AdminQuotesPage() {
  const [items, setItems] = useState<QuoteDTO[]>([]);

  async function load() {
    const res = await fetch("/api/admin/quotes");
    if (res.ok) setItems((await res.json()).items || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function updateStatus(id: string, status: string) {
    await fetch(`/api/admin/quotes/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status })
    });
    load();
  }

  return (
    <div className="space-y-6">
      <h1 className="font-heading text-2xl font-bold text-white">B2B Quote Requests (RFQs)</h1>
      <div className="space-y-4">
        {items.length === 0 ? (
          <div className="industrial-panel p-8 text-center text-sm text-silver/60">
            No quotation requests submitted yet.
          </div>
        ) : (
          items.map((q) => (
            <div key={q.id} className="industrial-panel space-y-3 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="rounded bg-amberaccent/20 px-2 py-0.5 font-mono text-xs font-bold text-amberaccent">
                    {q.enquiryNumber}
                  </span>
                  <h2 className="mt-1 font-heading text-base font-bold text-white">
                    {q.productName} — Qty: {q.quantityRequired}
                  </h2>
                  <p className="font-mono text-xs text-silver/70">
                    {q.customerName} ({q.companyName}) • {q.email} • {q.phone} • Delivery: {q.deliveryLocation}
                  </p>
                </div>
                <select
                  value={q.status}
                  onChange={(ev) => updateStatus(q.id, ev.target.value)}
                  className="input-industrial w-auto py-1.5 text-xs"
                >
                  <option value="PENDING">PENDING</option>
                  <option value="REVIEWED">REVIEWED</option>
                  <option value="QUOTED">QUOTED</option>
                  <option value="CLOSED">CLOSED</option>
                </select>
              </div>
              <p className="text-sm text-silver-light">{q.technicalSpecifications}</p>
              {q.drawingUrl && (
                <a
                  href={q.drawingUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 font-mono text-xs text-amberaccent hover:underline"
                >
                  <Paperclip className="h-3.5 w-3.5" />
                  Attached Drawing: {q.drawingFileName || "Download File"}
                </a>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
