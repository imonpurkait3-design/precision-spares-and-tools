"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  PlusSquare,
  Sparkles,
  Image as ImageIcon,
  Images,
  MessageSquareQuote,
  Inbox,
  FileSpreadsheet,
  Settings,
  UserCog,
  LogOut
} from "lucide-react";

const MENU = [
  { label: "Dashboard Overview", href: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Manage Products", href: "/admin/dashboard/products", icon: Package },
  { label: "Add New Product", href: "/admin/dashboard/products/new", icon: PlusSquare },
  { label: "AI Image Generator", href: "/admin/dashboard/ai-generator", icon: Sparkles },
  { label: "Image Library", href: "/admin/dashboard/media", icon: ImageIcon },
  { label: "Gallery Management", href: "/admin/dashboard/gallery", icon: Images },
  { label: "Testimonials", href: "/admin/dashboard/testimonials", icon: MessageSquareQuote },
  { label: "Customer Enquiries", href: "/admin/dashboard/enquiries", icon: Inbox },
  { label: "Quote Requests", href: "/admin/dashboard/quotes", icon: FileSpreadsheet },
  { label: "Website Settings", href: "/admin/dashboard/settings", icon: Settings },
  { label: "Admin Profile", href: "/admin/dashboard/profile", icon: UserCog }
];

export function AdminSidebar({ adminName, adminRole }: { adminName: string; adminRole: string }) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <aside className="flex w-64 shrink-0 flex-col border-r border-silver/15 bg-navy-deep">
      <div className="border-b border-silver/15 p-5">
        <Link href="/admin/dashboard" className="flex items-center gap-3">
          <img src="/images/logo-mark.svg" alt="PST" className="h-9 w-9 rounded-lg" />
          <div className="leading-tight">
            <p className="font-heading text-xs font-bold tracking-wider text-white">
              PST ADMIN CMS
            </p>
            <p className="font-mono text-[10px] text-amberaccent">{adminRole}</p>
          </div>
        </Link>
        <p className="mt-3 truncate text-xs text-silver/70">Signed in as {adminName}</p>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label="Admin Navigation">
        {MENU.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/admin/dashboard"
              ? pathname === item.href
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-xs font-medium transition ${
                active
                  ? "bg-amberaccent font-semibold text-navy"
                  : "text-silver hover:bg-navy-light hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-silver/15 p-3">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-xs font-semibold text-red-300 transition hover:bg-red-950/60 hover:text-red-200"
        >
          <LogOut className="h-4 w-4" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
