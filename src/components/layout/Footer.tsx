import Link from "next/link";
import { prisma } from "@/lib/prisma";

export async function Footer() {
  let settings: {
    officialAddress: string | null;
    phoneNumber: string | null;
    businessEmail: string | null;
    businessHours: string | null;
  } | null = null;

  try {
    settings = await prisma.websiteSetting.findUnique({
      where: { id: "default" },
      select: {
        officialAddress: true,
        phoneNumber: true,
        businessEmail: true,
        businessHours: true
      }
    });
  } catch {
    // Graceful fallback when DB is unreachable during build
  }

  return (
    <footer className="border-t border-silver/15 bg-navy-deep text-silver">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <img
                src="/images/logo-mark.svg"
                alt="Precision Spares and Tools"
                className="h-10 w-10 rounded-lg"
              />
              <div>
                <p className="font-heading text-sm font-bold tracking-wider text-white">
                  PRECISION SPARES AND TOOLS
                </p>
                <p className="font-mono text-[10px] tracking-widest text-amberaccent">
                  RAILWAY &amp; INDUSTRIAL ENGINEERING
                </p>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-silver/80">
              PRECISION SPARES AND TOOLS — ENGINEERING RELIABILITY FOR THE FUTURE OF RAILWAYS.
            </p>
          </div>

          <div>
            <h3 className="mb-4 font-heading text-xs font-semibold uppercase tracking-widest text-white">
              Navigation
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link href="/about" className="hover:text-amberaccent">About Us</Link></li>
              <li><Link href="/products" className="hover:text-amberaccent">Product Catalogue</Link></li>
              <li><Link href="/manufacturing" className="hover:text-amberaccent">Manufacturing &amp; Capabilities</Link></li>
              <li><Link href="/industries" className="hover:text-amberaccent">Industries We Serve</Link></li>
              <li><Link href="/gallery" className="hover:text-amberaccent">Gallery</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 font-heading text-xs font-semibold uppercase tracking-widest text-white">
              Client Portal &amp; Legal
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link href="/request-quote" className="hover:text-amberaccent">Request a B2B Quote</Link></li>
              <li><Link href="/testimonials" className="hover:text-amberaccent">Client Testimonials</Link></li>
              <li><Link href="/contact" className="hover:text-amberaccent">Contact Us</Link></li>
              <li><Link href="/privacy-policy" className="hover:text-amberaccent">Privacy Policy</Link></li>
              <li><Link href="/admin/login" className="font-mono text-xs text-silver/60 hover:text-silver">Administrator Portal</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 font-heading text-xs font-semibold uppercase tracking-widest text-white">
              Corporate Contact
            </h3>
            <div className="space-y-2 text-sm text-silver/80">
              <p>
                <span className="font-mono text-xs text-silver/50">ADDRESS: </span>
                {settings?.officialAddress || "Official address configured via Admin Website Settings."}
              </p>
              <p>
                <span className="font-mono text-xs text-silver/50">PHONE: </span>
                {settings?.phoneNumber || "Available via Contact Form"}
              </p>
              <p>
                <span className="font-mono text-xs text-silver/50">EMAIL: </span>
                {settings?.businessEmail || "Available via Contact Form"}
              </p>
              {settings?.businessHours && (
                <p>
                  <span className="font-mono text-xs text-silver/50">HOURS: </span>
                  {settings.businessHours}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-silver/10 pt-8 text-xs text-silver/60 sm:flex-row">
          <p>© {new Date().getFullYear()} Precision Spares and Tools. All rights reserved.</p>
          <p className="font-mono text-[11px]">
            High-Grade Electrical &amp; Mechanical Components • India
          </p>
        </div>
      </div>
    </footer>
  );
}
