"use client";

import { useEffect, useState } from "react";

interface EnquiryDTO {
  id: string;
  fullName: string;
  companyName: string | null;
  email: string;
  phone: string;
  enquiryType: string;
  message: string;
  status: string;
  createdAt: string;
}

export default function AdminEnquiriesPage() {
  const [items, setItems] = useState<EnquiryDTO[]>([]);

  async function load() {
    const res = await fetch("/api/admin/enquiries");
    if (res.ok) setItems((await res.json()).items || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function updateStatus(id: string, status: string) {
    await fetch(`/api/admin/enquiries/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status })
    });
    load();
  }

  return (
    <div className="space-y-6">
      <h1 className="font-heading text-2xl font-bold text-white">Customer Enquiries</h1>
      <div className="space-y-4">
        {items.length === 0 ? (
          <div className="industrial-panel p-8 text-center text-sm text-silver/60">
            No customer enquiries received yet.
          </div>
        ) : (
          items.map((e) => (
            <div key={e.id} className="industrial-panel space-y-2 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-heading text-base font-bold text-white">
                    {e.fullName} {e.companyName ? `— ${e.companyName}` : ""}
                  </p>
                  <p className="font-mono text-xs text-silver/70">
                    {e.email} • {e.phone} • {e.enquiryType}
                  </p>
                </div>
                <select
                  value={e.status}
                  onChange={(ev) => updateStatus(e.id, ev.target.value)}
                  className="input-industrial w-auto py-1.5 text-xs"
                >
                  <option value="NEW">NEW</option>
                  <option value="IN_REVIEW">IN REVIEW</option>
                  <option value="RESPONDED">RESPONDED</option>
                  <option value="ARCHIVED">ARCHIVED</option>
                </select>
              </div>
              <p className="text-sm text-silver-light">{e.message}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
