"use client";

import { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";

const ENQUIRY_TYPES = [
  "General Corporate Enquiry",
  "Railway Component Supply",
  "Metro Rail Components",
  "Electrical Components",
  "Mechanical Components",
  "Custom Engineering & Tooling",
  "Vendor Registration / Partnership"
];

export function ContactFormClient() {
  const [form, setForm] = useState({
    fullName: "",
    companyName: "",
    email: "",
    phone: "",
    enquiryType: ENQUIRY_TYPES[0],
    productOfInterest: "",
    message: "",
    website: "" // honeypot
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to submit enquiry. Please check all fields.");
        return;
      }
      setSuccess(data.message);
      setForm({
        fullName: "",
        companyName: "",
        email: "",
        phone: "",
        enquiryType: ENQUIRY_TYPES[0],
        productOfInterest: "",
        message: "",
        website: ""
      });
    } catch {
      setError("Network error while submitting your enquiry. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="industrial-panel space-y-5 p-6 sm:p-8">
      {/* Honeypot anti-spam field */}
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

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block font-mono text-xs uppercase text-silver">
            Full Name *
          </label>
          <input
            required
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            placeholder="Your full name"
            className="input-industrial"
          />
        </div>
        <div>
          <label className="mb-1.5 block font-mono text-xs uppercase text-silver">
            Company Name
          </label>
          <input
            value={form.companyName}
            onChange={(e) => setForm({ ...form, companyName: e.target.value })}
            placeholder="Organization / Department"
            className="input-industrial"
          />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block font-mono text-xs uppercase text-silver">
            Email Address *
          </label>
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="name@company.com"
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
            Enquiry Type *
          </label>
          <select
            value={form.enquiryType}
            onChange={(e) => setForm({ ...form, enquiryType: e.target.value })}
            className="input-industrial"
          >
            {ENQUIRY_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1.5 block font-mono text-xs uppercase text-silver">
            Product of Interest
          </label>
          <input
            value={form.productOfInterest}
            onChange={(e) => setForm({ ...form, productOfInterest: e.target.value })}
            placeholder="Component name or code"
            className="input-industrial"
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block font-mono text-xs uppercase text-silver">
          Message *
        </label>
        <textarea
          required
          rows={5}
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
          placeholder="Describe your operational requirements, part specifications, or enquiry details..."
          className="input-industrial"
        />
      </div>

      {error && (
        <div className="rounded-md border border-red-500/40 bg-red-950/50 p-3 text-sm text-red-200">
          {error}
        </div>
      )}
      {success && (
        <div className="flex items-center gap-2 rounded-md border border-emerald-500/40 bg-emerald-950/50 p-3 text-sm text-emerald-200">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      <button type="submit" disabled={submitting} className="btn-primary w-full sm:w-auto">
        <Send className="h-4 w-4" />
        {submitting ? "SUBMITTING ENQUIRY..." : "SUBMIT ENQUIRY"}
      </button>
    </form>
  );
}
