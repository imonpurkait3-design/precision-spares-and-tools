import Link from "next/link";
import dynamic from "next/dynamic";
import {
  ArrowRight,
  Cpu,
  ShieldCheck,
  Wrench,
  TrainFront,
  Clock,
  Handshake,
  Factory,
  Layers
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { PublicShell } from "@/components/layout/PublicShell";
import { HeroSection } from "@/components/home/HeroSection";
import { TestimonialSlider } from "@/components/testimonials/TestimonialSlider";

const IndustrialGearCanvas = dynamic(
  () =>
    import("@/components/three/IndustrialGearCanvas").then(
      (mod) => mod.IndustrialGearCanvas
    ),
  { ssr: false }
);

export const revalidate = 60;

const FEATURES = [
  {
    title: "Precision Engineering",
    desc: "Exact-specification manufacturing engineered for tight tolerances across critical electrical and mechanical assemblies.",
    icon: Cpu
  },
  {
    title: "Quality Commitment",
    desc: "Structured multi-stage inspection and strict quality control embedded across every production batch.",
    icon: ShieldCheck
  },
  {
    title: "Industrial Durability",
    desc: "Materials and finishes selected to perform reliably under demanding mechanical, thermal, and transit operating conditions.",
    icon: Wrench
  },
  {
    title: "Railway Industry Expertise",
    desc: "Dedicated manufacturing alignment with Indian Railways, Metro Rail networks, and public transit infrastructure.",
    icon: TrainFront
  },
  {
    title: "Timely Delivery",
    desc: "Disciplined production scheduling and dispatch coordination to keep rail and industrial operations running without interruption.",
    icon: Clock
  },
  {
    title: "Customer-Centric Solutions",
    desc: "Responsive technical collaboration from specification review through custom component delivery.",
    icon: Handshake
  }
];

const CORE_INDUSTRIES = [
  {
    name: "Indian Railways",
    desc: "Dependable electrical and mechanical spares supporting railway rolling stock, track-side systems, and rail infrastructure.",
    image: "/images/hero-railway-cnc.webp"
  },
  {
    name: "Metro Rail",
    desc: "Precision-engineered components built for modern urban public transit networks and high-availability metro systems.",
    image: "/images/metro-infrastructure.webp"
  },
  {
    name: "Heavy Engineering",
    desc: "Durable machined parts and assemblies engineered to perform in high-load industrial environments.",
    image: "/images/mechanical-components.webp"
  },
  {
    name: "Allied Industrial Sectors",
    desc: "Exact-specification electrical and mechanical spares supporting allied engineering and infrastructure operations.",
    image: "/images/electrical-components.webp"
  }
];

export default async function HomePage() {
  let settings: { heroVideoUrl: string | null } | null = null;
  let products: Array<{
    id: string;
    name: string;
    slug: string;
    productCode: string;
    category: { name: string };
    images: Array<{ url: string; altText: string; isIllustrative: boolean }>;
  }> = [];
  let gallery: Array<{
    id: string;
    title: string;
    category: string;
    url: string;
    altText: string;
  }> = [];
  let testimonials: Array<{
    id: string;
    clientName: string;
    designation: string | null;
    companyName: string;
    sector: string | null;
    quote: string;
    category: string;
  }> = [];

  try {
    [settings, products, gallery, testimonials] = await Promise.all([
      prisma.websiteSetting.findUnique({
        where: { id: "default" },
        select: { heroVideoUrl: true }
      }),
      prisma.product.findMany({
        where: { status: "PUBLISHED" },
        include: {
          category: { select: { name: true } },
          images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }], take: 1 }
        },
        orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
        take: 6
      }),
      prisma.galleryImage.findMany({
        where: { status: "PUBLISHED", mediaType: "IMAGE" },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
        take: 6
      }),
      prisma.testimonial.findMany({
        where: { status: "PUBLISHED" },
        orderBy: [{ featured: "desc" }, { sortOrder: "asc" }],
        take: 6
      })
    ]);
  } catch {
    // Allow graceful rendering if DB is not connected yet
  }

  return (
    <PublicShell>
      {/* 1. Full-Screen Hero */}
      <HeroSection heroVideoUrl={settings?.heroVideoUrl} />

      {/* 2. Company Introduction */}
      <section id="company-intro" className="relative border-t border-silver/10 bg-navy py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="space-y-6 lg:col-span-6">
            <span className="tech-badge">CORPORATE PROFILE</span>
            <h2 className="font-heading text-3xl font-bold tracking-tight text-white sm:text-4xl">
              PRECISION THAT POWERS PROGRESS
            </h2>
            <div className="space-y-4 text-sm leading-relaxed text-silver sm:text-base">
              <p>
                Precision Spares and Tools is a trusted manufacturer of high-grade electrical
                and mechanical components, specializing in precision-engineered materials for
                heavy industry and public transit infrastructure.
              </p>
              <p>
                We proudly support the backbone of modern transportation by supplying durable,
                exact-specification spares and tools to Indian Railways, Metro Rail networks,
                and allied engineering sectors.
              </p>
              <p>
                Built on a foundation of technical accuracy and strict quality control, every
                component we produce is engineered to perform reliably under demanding
                operational conditions.
              </p>
              <p>
                At Precision Spares and Tools, we combine manufacturing expertise with a
                commitment to timely delivery—helping keep critical rail and industrial
                systems running safely and efficiently.
              </p>
            </div>
            <div className="pt-2">
              <Link href="/about" className="btn-primary">
                DISCOVER OUR COMPANY
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="space-y-4 lg:col-span-6">
            <IndustrialGearCanvas />
            <div className="grid grid-cols-2 gap-4">
              <div className="overflow-hidden rounded-xl border border-silver/15 bg-graphite">
                <img
                  src="/images/mechanical-components.webp"
                  alt="Illustrative studio visual of precision-machined mechanical components"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
              <div className="overflow-hidden rounded-xl border border-silver/15 bg-graphite">
                <img
                  src="/images/electrical-components.webp"
                  alt="Illustrative studio visual of industrial electrical railway fittings"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Feature Highlights (6 Animated Cards) */}
      <section className="border-t border-silver/10 bg-navy-deep py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className="tech-badge">ENGINEERING STANDARDS</span>
            <h2 className="mt-4 font-heading text-3xl font-bold text-white sm:text-4xl">
              BUILT FOR CRITICAL INFRASTRUCTURE
            </h2>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="group rounded-xl border border-silver/15 bg-graphite/90 p-7 transition-all duration-300 hover:-translate-y-1 hover:border-amberaccent/60 hover:shadow-[0_12px_36px_rgba(0,0,0,0.45)]"
                >
                  <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-lg bg-steel/40 text-amberaccent transition-colors group-hover:bg-amberaccent group-hover:text-navy">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="font-heading text-lg font-bold text-white">{f.title}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-silver/80">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Industries We Serve */}
      <section className="border-t border-silver/10 bg-navy py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="tech-badge">SECTOR FOCUS</span>
              <h2 className="mt-4 font-heading text-3xl font-bold text-white sm:text-4xl">
                INDUSTRIES WE SERVE
              </h2>
            </div>
            <Link
              href="/industries"
              className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-amberaccent hover:underline"
            >
              EXPLORE ALL SECTORS <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {CORE_INDUSTRIES.map((ind) => (
              <Link
                key={ind.name}
                href="/industries"
                className="group relative overflow-hidden rounded-xl border border-silver/15 bg-graphite"
              >
                <div className="aspect-[4/3] overflow-hidden">
                  <img
                    src={ind.image}
                    alt={ind.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-5">
                  <h3 className="font-heading text-base font-bold text-white group-hover:text-amberaccent">
                    {ind.name}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-silver/80">{ind.desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Dynamic Product Preview */}
      <section className="border-t border-silver/10 bg-navy-deep py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="tech-badge">LIVE CATALOGUE</span>
              <h2 className="mt-4 font-heading text-3xl font-bold text-white sm:text-4xl">
                SELECTED COMPONENTS &amp; SPARES
              </h2>
            </div>
            <Link href="/products" className="btn-secondary text-xs">
              VIEW ALL PRODUCTS <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {products.length === 0 ? (
            <div className="industrial-panel mt-10 p-10 text-center">
              <Layers className="mx-auto mb-3 h-9 w-9 text-amberaccent" />
              <p className="font-heading text-lg font-semibold text-white">
                Dynamic Database-Driven Product Catalogue
              </p>
              <p className="mx-auto mt-2 max-w-xl text-sm text-silver/80">
                Products published by the administrator automatically appear here with live
                specifications, category tags, and quotation links.
              </p>
              <Link href="/products" className="btn-primary mt-6">
                BROWSE PRODUCT CATEGORIES
              </Link>
            </div>
          ) : (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => (
                <article
                  key={product.id}
                  className="group overflow-hidden rounded-xl border border-silver/15 bg-graphite transition hover:border-amberaccent/60"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-navy-deep">
                    <img
                      src={product.images[0]?.url || "/images/mechanical-components.webp"}
                      alt={product.images[0]?.altText || product.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <span className="absolute left-3 top-3 rounded bg-navy/90 px-2 py-0.5 font-mono text-[11px] text-amberaccent">
                      {product.productCode}
                    </span>
                  </div>
                  <div className="p-5">
                    <p className="font-mono text-[11px] uppercase tracking-widest text-silver/65">
                      {product.category.name}
                    </p>
                    <h3 className="mt-1 font-heading text-lg font-bold text-white">
                      {product.name}
                    </h3>
                    <Link
                      href={`/products/${product.slug}`}
                      className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amberaccent hover:underline"
                    >
                      VIEW PRODUCT <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 6. Manufacturing Preview */}
      <section className="border-t border-silver/10 bg-navy py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div className="space-y-5">
            <span className="tech-badge">MANUFACTURING EXCELLENCE</span>
            <h2 className="font-heading text-3xl font-bold text-white sm:text-4xl">
              BUILT ON PRECISION. DRIVEN BY ENGINEERING.
            </h2>
            <p className="text-sm leading-relaxed text-silver sm:text-base">
              From technical specification review and material selection through precision
              fabrication, quality inspection, and dispatch, our production workflow is
              structured for repeatability and reliability across railway and industrial
              applications.
            </p>
            <Link href="/manufacturing" className="btn-primary">
              <Factory className="h-4 w-4" />
              EXPLORE MANUFACTURING CAPABILITIES
            </Link>
          </div>
          <div className="overflow-hidden rounded-2xl border border-silver/15 bg-graphite">
            <img
              src="/images/metro-infrastructure.webp"
              alt="Modern metro rail transit infrastructure"
              className="aspect-video w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* 7. Dynamic Gallery Preview */}
      {gallery.length > 0 && (
        <section className="border-t border-silver/10 bg-navy-deep py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between">
              <div>
                <span className="tech-badge">VISUAL ARCHIVE</span>
                <h2 className="mt-4 font-heading text-3xl font-bold text-white">
                  ENGINEERING &amp; COMPONENT GALLERY
                </h2>
              </div>
              <Link href="/gallery" className="font-mono text-xs text-amberaccent hover:underline">
                VIEW FULL GALLERY →
              </Link>
            </div>
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {gallery.map((g) => (
                <div
                  key={g.id}
                  className="overflow-hidden rounded-xl border border-silver/15 bg-graphite"
                >
                  <img
                    src={g.url}
                    alt={g.altText || g.title}
                    className="aspect-[4/3] w-full object-cover"
                  />
                  <div className="p-4">
                    <p className="font-mono text-[10px] uppercase text-amberaccent">{g.category}</p>
                    <p className="mt-1 font-heading text-sm font-semibold text-white">{g.title}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 8. Dynamic Testimonial Preview */}
      <section className="border-t border-silver/10 bg-navy py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex items-end justify-between">
            <div>
              <span className="tech-badge">CLIENT RELATIONSHIPS</span>
              <h2 className="mt-4 font-heading text-3xl font-bold text-white">
                CLIENT FEEDBACK
              </h2>
            </div>
            <Link
              href="/testimonials"
              className="font-mono text-xs uppercase text-amberaccent hover:underline"
            >
              TESTIMONIALS PAGE →
            </Link>
          </div>
          <TestimonialSlider items={testimonials} />
        </div>
      </section>

      {/* 9. Final CTA */}
      <section className="relative overflow-hidden border-t border-silver/15 bg-gradient-to-r from-navy-deep via-steel/50 to-navy-deep py-24">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-amberaccent">
            ENGINEERING RELIABILITY FOR THE FUTURE OF RAILWAYS
          </p>
          <h2 className="mt-4 font-heading text-3xl font-bold text-white sm:text-4xl">
            LOOKING FOR RELIABLE RAILWAY AND INDUSTRIAL COMPONENTS?
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm text-silver sm:text-base">
            Share your part specifications, drawings, or procurement schedule with our team
            for responsive technical support and exact-specification supply.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link href="/request-quote" className="btn-primary">
              DISCUSS YOUR REQUIREMENTS
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/contact" className="btn-secondary">
              CONTACT OUR TEAM
            </Link>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
