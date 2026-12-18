"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, Lock, ShieldCheck, ArrowLeft } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [forgotMode, setForgotMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setInfo(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Authentication failed.");
        return;
      }
      router.push("/admin/dashboard");
      router.refresh();
    } catch {
      setError("Unable to reach authentication server.");
    } finally {
      setLoading(false);
    }
  }

  async function handleForgot(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setInfo(null);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email })
      });
      const data = await res.json();
      setInfo(data.message || "If the account exists, reset instructions were sent.");
    } catch {
      setError("Failed to initiate password reset.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-navy px-4 py-12">
      <div className="absolute inset-0 bg-metallic-grid bg-grid-48 opacity-40" />

      <div className="relative z-10 w-full max-w-md space-y-6">
        <div className="text-center">
          <img
            src="/images/logo-mark.svg"
            alt="Precision Spares and Tools"
            className="mx-auto h-14 w-14 rounded-xl"
          />
          <p className="mt-4 font-mono text-xs uppercase tracking-[0.25em] text-amberaccent">
            RESTRICTED ADMINISTRATIVE PORTAL
          </p>
          <h1 className="mt-2 font-heading text-2xl font-bold text-white">
            PRECISION SPARES AND TOOLS
          </h1>
        </div>

        <div className="industrial-panel p-8">
          <div className="mb-6 flex items-center gap-2 border-b border-silver/15 pb-4">
            <ShieldCheck className="h-5 w-5 text-amberaccent" />
            <h2 className="font-heading text-base font-semibold text-white">
              {forgotMode ? "Administrator Password Recovery" : "Secure Administrator Sign In"}
            </h2>
          </div>

          {forgotMode ? (
            <form onSubmit={handleForgot} className="space-y-4">
              <div>
                <label className="mb-1.5 block font-mono text-xs uppercase text-silver">
                  Administrator Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@company.com"
                  className="input-industrial"
                />
              </div>
              {info && (
                <div className="rounded-md border border-emerald-500/40 bg-emerald-950/50 p-3 text-xs text-emerald-200">
                  {info}
                </div>
              )}
              {error && (
                <div className="rounded-md border border-red-500/40 bg-red-950/50 p-3 text-xs text-red-200">
                  {error}
                </div>
              )}
              <button type="submit" disabled={loading} className="btn-primary w-full">
                {loading ? "PROCESSING..." : "SEND RESET INSTRUCTIONS"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setForgotMode(false);
                  setError(null);
                  setInfo(null);
                }}
                className="w-full text-center font-mono text-xs text-silver hover:text-white"
              >
                Return to Sign In
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <label className="mb-1.5 block font-mono text-xs uppercase text-silver">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@company.com"
                  className="input-industrial"
                />
              </div>

              <div>
                <label className="mb-1.5 block font-mono text-xs uppercase text-silver">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPwd ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter administrator password"
                    className="input-industrial pr-11"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd((v) => !v)}
                    aria-label={showPwd ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-silver/70 hover:text-white"
                  >
                    {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="rounded-md border border-red-500/40 bg-red-950/50 p-3 text-xs text-red-200">
                  {error}
                </div>
              )}

              <button type="submit" disabled={loading} className="btn-primary w-full">
                <Lock className="h-4 w-4" />
                {loading ? "AUTHENTICATING..." : "SIGN IN TO DASHBOARD"}
              </button>

              <div className="flex items-center justify-between pt-1 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setForgotMode(true);
                    setError(null);
                  }}
                  className="font-mono text-silver/80 hover:text-amberaccent"
                >
                  Forgot password?
                </button>
                <span className="font-mono text-[10px] text-silver/50">
                  Rate-limited • HTTP-only Cookie
                </span>
              </div>
            </form>
          )}
        </div>

        <div className="text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-mono text-xs text-silver/70 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Return to Public Website
          </Link>
        </div>
      </div>
    </div>
  );
}
