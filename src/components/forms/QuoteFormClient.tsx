"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Upload, FileCheck } from "lucide-react";

export function QuoteFormClient() {
  const searchParams = useSearchParams();
  const [form, setForm] = useState({
    customerName: "",
    companyName: "",
    email: "",
    phone: "",
    productId: searchParams.get("productId") || "",
    productName: searchParams.get("product") || "",
    quantityRequired: "",
    technicalSpecifications: "",
    deliveryLocation: "",
    additionalRequirements: "",
    website: ""
  });
  const [drawing, setDrawing] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [enquiryNumber, setEnquiryNumber] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setEnquiryNumber(null);

    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (drawing) fd.append("drawing", drawing);

      const res = await fetch("/api/quotes", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Please verify all required quotation fields.");
        return;
      }

      setEnquiryNumber(data.enquiryNumber);
      setForm({
        customerName: "",
        companyName: "",
        email: "",
        phone: "",
        productId: "",
        productName: "",
        quantityRequired: "",
        technicalSpecifications: "",
        deliveryLocation: "",
        additionalRequirements: "",
        website: ""
      });
      setDrawing(null);
    } catch {
      setError("Network error while submitting quote request.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="industrial-panel space-y-6 p-6 sm:p-8">
      <input
        type="text"
        name="website"
        value={form.website}
        onChange={(e) => setForm({ ...form, website: e.target.value })}
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
      />

      {enquiryNumber && (
        <div className="rounded-lg border border-emerald-500/40 bg-emerald-950/60 p-5 text-emerald-100">
          <div className="flex items-center gap-2 font-heading text-base font-bold">
            <CheckCircle2 className="h-5 w-5 text-emerald-400" />
            Quotation Request Submitted Successfully
          </div>
          <p className="mt-2 text-sm">
            Your unique RFQ Reference Number is{" "}
            <span className="rounded bg-navy px-2 py-0.5 font-mono font-bold text-amberaccent">
              {enquiryNumber}
            </span>
            . Our engineering sales team has been notified and will respond promptly.
          </p>
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block font-mono text-xs uppercase text-silver">
            Customer Name *
          </label>
          <input
            required
            value={form.customerName}
            onChange={(e) => setForm({ ...form, customerName: e.target.value })}
            placeholder="Full Name"
            className="input-industrial"
          />
        </div>
        <div>
          <label className="mb-1.5 block font-mono text-xs uppercase text-silver">
            Company Name *
          </label>
          <input
            required
            value={form.companyName}
            onChange={(e) => setForm({ ...form, companyName: e.target.value })}
            placeholder="Organization / Railway Division"
            className="input-industrial"
          />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block font-mono text-xs uppercase text-silver">
            Business Email *
          </label>
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="procurement@company.com"
            className="input-industrial"
          />
        </div>
        <div>
          <label className="mb-1.5 block font-mono text-xs uppercase text-silver">
            Phone Number *
          </label>
          <input
            required
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="+91 ..."
            className="input-industrial"
          />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block font-mono text-xs uppercase text-silver">
            Product / Component *
          </label>
          <input
            required
            value={form.productName}
            onChange={(e) => setForm({ ...form, productName: e.target.value })}
            placeholder="Component name or part number"
            className="input-industrial"
          />
        </div>
        <div>
          <label className="mb-1.5 block font-mono text-xs uppercase text-silver">
            Quantity Required *
          </label>
          <input
            required
            value={form.quantityRequired}
            onChange={(e) => setForm({ ...form, quantityRequired: e.target.value })}
            placeholder="e.g., 250 units / 50 sets"
            className="input-industrial"
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block font-mono text-xs uppercase text-silver">
          Delivery Location *
        </label>
        <input
          required
          value={form.deliveryLocation}
          onChange={(e) => setForm({ ...form, deliveryLocation: e.target.value })}
          placeholder="City, State, Depot / Plant Location"
          className="input-industrial"
        />
      </div>

      <div>
        <label className="mb-1.5 block font-mono text-xs uppercase text-silver">
          Technical Specifications *
        </label>
        <textarea
          required
          rows={4}
          value={form.technicalSpecifications}
          onChange={(e) => setForm({ ...form, technicalSpecifications: e.target.value })}
          placeholder="Material grade, dimensions, tolerances, electrical ratings, or applicable reference standards..."
          className="input-industrial"
        />
      </div>

      <div>
        <label className="mb-1.5 block font-mono text-xs uppercase text-silver">
          Additional Requirements
        </label>
        <textarea
          rows={3}
          value={form.additionalRequirements}
          onChange={(e) => setForm({ ...form, additionalRequirements: e.target.value })}
          placeholder="Inspection protocols, packaging requirements, or target delivery schedule..."
          className="input-industrial"
        />
      </div>

      <div>
        <label className="mb-1.5 block font-mono text-xs uppercase text-silver">
          Reference Drawing / Specification File (PDF, PNG, JPG, DWG, DXF — max 15 MB)
        </label>
        <label className="flex cursor-pointer items-center justify-center gap-3 rounded-lg border border-dashed border-silver/30 bg-navy-deep/70 px-4 py-6 text-sm text-silver transition hover:border-amberaccent">
          {drawing ? (
            <>
              <FileCheck className="h-5 w-5 text-amberaccent" />
              <span>{drawing.name}</span>
            </>
          ) : (
            <>
              <Upload className="h-5 w-5 text-amberaccent" />
              <span>Click to attach engineering drawing or technical sheet</span>
            </>
          )}
          <input
            type="file"
            accept=".pdf,.png,.jpg,.jpeg,.webp,.dwg,.dxf"
            onChange={(e) => setDrawing(e.target.files?.[0] || null)}
            className="hidden"
          />
        </label>
      </div>

      {error && (
        <div className="rounded-md border border-red-500/40 bg-red-950/50 p-3 text-sm text-red-200">
          {error}
        </div>
      )}

      <button type="submit" disabled={submitting} className="btn-primary w-full sm:w-auto">
        {submitting ? "GENERATING RFQ..." : "SUBMIT QUOTATION REQUEST"}
      </button>
    </form>
  );
}
