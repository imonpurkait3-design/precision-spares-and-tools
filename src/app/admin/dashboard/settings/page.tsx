"use client";

import { useEffect, useState } from "react";
import { Save } from "lucide-react";

export default function AdminSettingsPage() {
  const [form, setForm] = useState({
    officialAddress: "",
    phoneNumber: "",
    businessEmail: "",
    whatsappNumber: "",
    businessHours: "",
    mapEmbedUrl: "",
    heroVideoUrl: "",
    seoTitle: "",
    seoDescription: ""
  });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((d) => {
        if (d.settings) {
          setForm({
            officialAddress: d.settings.officialAddress || "",
            phoneNumber: d.settings.phoneNumber || "",
            businessEmail: d.settings.businessEmail || "",
            whatsappNumber: d.settings.whatsappNumber || "",
            businessHours: d.settings.businessHours || "",
            mapEmbedUrl: d.settings.mapEmbedUrl || "",
            heroVideoUrl: d.settings.heroVideoUrl || "",
            seoTitle: d.settings.seoTitle || "",
            seoDescription: d.settings.seoDescription || ""
          });
        }
      });
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaved(false);
    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form)
    });
    if (res.ok) setSaved(true);
  }

  return (
    <form onSubmit={handleSave} className="max-w-3xl space-y-5">
      <h1 className="font-heading text-2xl font-bold text-white">Website Settings</h1>
      <div className="industrial-panel space-y-4 p-6">
        <textarea rows={2} value={form.officialAddress} onChange={(e) => setForm({ ...form, officialAddress: e.target.value })} placeholder="Official Company Address" className="input-industrial" />
        <div className="grid gap-4 sm:grid-cols-2">
          <input value={form.phoneNumber} onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })} placeholder="Official Phone Number" className="input-industrial" />
          <input value={form.whatsappNumber} onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })} placeholder="WhatsApp Number" className="input-industrial" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <input type="email" value={form.businessEmail} onChange={(e) => setForm({ ...form, businessEmail: e.target.value })} placeholder="Business Email" className="input-industrial" />
          <input value={form.businessHours} onChange={(e) => setForm({ ...form, businessHours: e.target.value })} placeholder="Business Hours (e.g. Mon–Sat, 9:00 AM – 6:00 PM)" className="input-industrial" />
        </div>
        <input value={form.mapEmbedUrl} onChange={(e) => setForm({ ...form, mapEmbedUrl: e.target.value })} placeholder="Google Maps Embed URL" className="input-industrial" />
        <input value={form.heroVideoUrl} onChange={(e) => setForm({ ...form, heroVideoUrl: e.target.value })} placeholder="Hero Background Video URL (.mp4)" className="input-industrial" />
        <input value={form.seoTitle} onChange={(e) => setForm({ ...form, seoTitle: e.target.value })} placeholder="Default SEO Title" className="input-industrial" />
        <textarea rows={2} value={form.seoDescription} onChange={(e) => setForm({ ...form, seoDescription: e.target.value })} placeholder="Default SEO Meta Description" className="input-industrial" />
        {saved && <p className="text-xs text-emerald-300">Website settings updated and public cache revalidated.</p>}
        <button type="submit" className="btn-primary text-xs">
          <Save className="h-4 w-4" /> SAVE WEBSITE SETTINGS
        </button>
      </div>
    </form>
  );
}
