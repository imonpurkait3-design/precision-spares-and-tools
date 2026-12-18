"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, ArrowUpRight } from "lucide-react";

const NAV_LINKS = [
  { label: "HOME", href: "/" },
  { label: "ABOUT US", href: "/about" },
  { label: "PRODUCTS", href: "/products" },
  { label: "MANUFACTURING", href: "/manufacturing" },
  { label: "INDUSTRIES", href: "/industries" },
  { label: "GALLERY", href: "/gallery" },
  { label: "TESTIMONIALS", href: "/testimonials" },
  { label: "CONTACT", href: "/contact" }
];

export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const isHome = pathname === "/";

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled || !isHome
          ? "border-b border-silver/15 bg-navy/95 shadow-xl backdrop-blur-md"
          : "bg-gradient-to-b from-navy/85 to-transparent"
      }`}
    >
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="group flex items-center gap-3">
          <motion.img
            src="/images/logo-mark.svg"
            alt="Precision Spares and Tools Logo"
            className="h-10 w-10 rounded-lg"
            whileHover={{ rotate: 4, scale: 1.04 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
          />
          <div className="leading-tight">
            <span className="block font-heading text-sm font-bold tracking-wider text-white sm:text-base">
              PRECISION SPARES
            </span>
            <span className="block font-mono text-[10px] tracking-[0.24em] text-amberaccent">
              AND TOOLS
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-5 xl:flex" aria-label="Main Navigation">
          {NAV_LINKS.map((item) => {
            const active =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative text-xs font-semibold tracking-wider transition-colors ${
                  active ? "text-amberaccent" : "text-silver hover:text-white"
                }`}
              >
                {item.label}
                {active && (
                  <motion.span
                    layoutId="nav-underline"
                    className="absolute -bottom-1.5 left-0 right-0 h-0.5 bg-amberaccent"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 xl:flex">
          <Link
            href="/request-quote"
            className="inline-flex items-center gap-1.5 rounded-md bg-amberaccent px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-navy transition-all hover:bg-amberaccent-hover hover:shadow-[0_0_20px_rgba(242,140,40,0.45)]"
          >
            REQUEST A QUOTE
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
          className="inline-flex items-center justify-center rounded-md border border-silver/25 p-2 text-white xl:hidden"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden border-b border-silver/15 bg-navy-deep/98 backdrop-blur-lg xl:hidden"
          >
            <div className="mx-auto flex max-w-7xl flex-col space-y-1 px-4 pb-6 pt-3">
              {NAV_LINKS.map((item) => {
                const active =
                  item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`rounded-md px-3 py-2.5 text-xs font-semibold tracking-wider ${
                      active
                        ? "bg-steel/40 text-amberaccent"
                        : "text-silver hover:bg-navy-light hover:text-white"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
              <Link
                href="/request-quote"
                className="mt-3 inline-flex items-center justify-center gap-2 rounded-md bg-amberaccent px-4 py-3 text-xs font-bold uppercase tracking-wider text-navy"
              >
                REQUEST A QUOTE
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
