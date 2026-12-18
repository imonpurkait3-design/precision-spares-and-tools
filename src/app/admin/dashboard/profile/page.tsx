"use client";

import { useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";

export default function AdminProfilePage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        if (d.admin) {
          setName(d.admin.name);
          setEmail(d.admin.email);
        }
      });
  }, []);

  async function handleUpdate(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    setErr(null);
    const res = await fetch("/api/admin/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        ...(newPassword ? { currentPassword, newPassword } : {})
      })
    });
    const data = await res.json();
    if (!res.ok) setErr(data.error || "Update failed.");
    else {
      setMsg("Administrator profile updated.");
      setCurrentPassword("");
      setNewPassword("");
    }
  }

  return (
    <form onSubmit={handleUpdate} className="max-w-xl space-y-5">
      <h1 className="font-heading text-2xl font-bold text-white">Admin Profile &amp; Security</h1>
      <div className="industrial-panel space-y-4 p-6">
        <div className="flex items-center gap-2 text-xs font-mono text-amberaccent">
          <ShieldCheck className="h-4 w-4" /> {email}
        </div>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Administrator Name" className="input-industrial" />
        <input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} placeholder="Current Password (required to change password)" className="input-industrial" />
        <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="New Password (min 12 chars)" className="input-industrial" />
        {err && <p className="text-xs text-red-300">{err}</p>}
        {msg && <p className="text-xs text-emerald-300">{msg}</p>}
        <button type="submit" className="btn-primary text-xs">UPDATE PROFILE</button>
      </div>
    </form>
  );
}
