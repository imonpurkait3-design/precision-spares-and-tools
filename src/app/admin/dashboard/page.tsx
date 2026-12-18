"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Package,
  CheckCircle2,
  FileEdit,
  Image as ImageIcon,
  Inbox,
  FileSpreadsheet,
  PlusSquare,
  Sparkles
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from "recharts";

interface DashboardPayload {
  stats: {
    totalProducts: number;
    publishedProducts: number;
    draftProducts: number;
    totalImages: number;
    totalEnquiries: number;
    pendingQuotes: number;
  };
  categoryDistribution: Array<{ name: string; count: number }>;
  recentLogs: Array<{
    id: string;
    action: string;
    entityType: string;
    createdAt: string;
    admin?: { name: string } | null;
  }>;
}

export default function AdminDashboardOverviewPage() {
  const [data, setData] = useState<DashboardPayload | null>(null);

  useEffect(() => {
    fetch("/api/admin/stats")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setData(d));
  }, []);

  const cards = [
    { label: "Total Products", value: data?.stats.totalProducts ?? 0, icon: Package },
    { label: "Published Products", value: data?.stats.publishedProducts ?? 0, icon: CheckCircle2 },
    { label: "Draft Products", value: data?.stats.draftProducts ?? 0, icon: FileEdit },
    { label: "Total Images", value: data?.stats.totalImages ?? 0, icon: ImageIcon },
    { label: "Total Enquiries", value: data?.stats.totalEnquiries ?? 0, icon: Inbox },
    { label: "Pending Quote Requests", value: data?.stats.pendingQuotes ?? 0, icon: FileSpreadsheet }
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase text-amberaccent">CONTROL CENTER</p>
          <h1 className="font-heading text-3xl font-bold text-white">Dashboard Overview</h1>
        </div>
        <div className="flex gap-3">
          <Link href="/admin/dashboard/products/new" className="btn-primary text-xs">
            <PlusSquare className="h-4 w-4" /> ADD NEW PRODUCT
          </Link>
          <Link href="/admin/dashboard/ai-generator" className="btn-secondary text-xs">
            <Sparkles className="h-4 w-4" /> AI IMAGE GENERATOR
          </Link>
        </div>
      </div>

      {/* 6 Statistics Cards */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className="industrial-panel flex items-center justify-between p-6">
              <div>
                <p className="font-mono text-xs uppercase text-silver/70">{c.label}</p>
                <p className="mt-2 font-heading text-3xl font-bold text-white">{c.value}</p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-steel/40 text-amberaccent">
                <Icon className="h-6 w-6" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Chart + Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="industrial-panel p-6 lg:col-span-7">
          <h2 className="mb-4 font-heading text-base font-bold text-white">
            Products by Category
          </h2>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.categoryDistribution || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(191,200,210,0.12)" />
                <XAxis dataKey="name" tick={{ fill: "#BFC8D2", fontSize: 10 }} interval={0} angle={-18} textAnchor="end" height={60} />
                <YAxis tick={{ fill: "#BFC8D2", fontSize: 11 }} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#071B33",
                    borderColor: "rgba(191,200,210,0.2)",
                    color: "#FFFFFF"
                  }}
                />
                <Bar dataKey="count" fill="#F28C28" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="industrial-panel p-6 lg:col-span-5">
          <h2 className="mb-4 font-heading text-base font-bold text-white">
            Recent Admin Activity
          </h2>
          <div className="space-y-3">
            {(data?.recentLogs || []).length === 0 ? (
              <p className="text-xs text-silver/60">No activity logs recorded yet.</p>
            ) : (
              data?.recentLogs.map((log) => (
                <div
                  key={log.id}
                  className="flex items-center justify-between rounded-lg border border-silver/10 bg-navy-deep/70 px-3.5 py-2.5 text-xs"
                >
                  <div>
                    <p className="font-mono font-semibold text-amberaccent">{log.action}</p>
                    <p className="text-silver/70">
                      {log.entityType} • {log.admin?.name || "System"}
                    </p>
                  </div>
                  <span className="font-mono text-[10px] text-silver/50">
                    {new Date(log.createdAt).toLocaleDateString()}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
