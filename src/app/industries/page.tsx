import type { Metadata } from "next";
import Link from "next/link";
import { TrainFront, TramFront, Factory, Building2, ArrowRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { PublicShell } from "@/components/layout/PublicShell";

export const metadata: Metadata = {
  title: "Industries We Serve",
  description:
    "Precision Spares and Tools supports Indian Railways, Metro Rail networks, Heavy Engineering, and allied industrial sectors."
};

export default async function IndustriesPage() {
  let confirmedSectors: Array<{ name: string; description: string }> = [];
  try {
    const settings = await prisma.websiteSetting.findUnique({ where: { id: "default" } });
    if (Array.isArray(settings?.confirmedSectors)) {
      confirmedSectors = settings.confirmedSectors as typeof confirmedSectors;
    }
  } catch {
    // Graceful fallback
  }

  return (
    <PublicShell>
      <section className="border-b border-silver/15 bg-navy-deep pb-16 pt-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="tech-badge">SECTOR SPECIALIZATION</span>
          <h1 className="mt-4 font-heading text-4xl font-bold text-white sm:text-5xl">
            INDUSTRIES WE SERVE
          </h1>
          <p className="mt-4 max-w-3xl text-base text-silver">
            Supplying durable, exact-specification electrical and mechanical components to
            public transit networks and demanding industrial environments.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl space-y-12 px-4 py-20 sm:px-6 lg:px-8">
        {/* Indian Railways */}
        <div className="industrial-panel grid overflow-hidden lg:grid-cols-12">
          <div className="lg:col-span-5">
            <img
              src="/images/hero-railway-cnc.webp"
              alt="Indian Railways industrial infrastructure"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="space-y-4 p-8 lg:col-span-7">
            <div className="inline-flex items-center gap-2 font-mono text-xs uppercase text-amberaccent">
              <TrainFront className="h-4 w-4" /> PRIMARY SECTOR
            </div>
            <h2 className="font-heading text-2xl font-bold text-white">INDIAN RAILWAYS</h2>
            <p className="text-sm leading-relaxed text-silver sm:text-base">
              We support railway infrastructure with dependable electrical and mechanical
              components and exact-specification industrial spares engineered for continuous
              duty, operational safety, and reliable replacement schedules.
            </p>
            <Link href="/products" className="inline-flex items-center gap-1.5 text-xs font-bold uppercase text-amberaccent hover:underline">
              EXPLORE RAILWAY SPARES <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Metro Rail */}
        <div className="industrial-panel grid overflow-hidden lg:grid-cols-12">
          <div className="space-y-4 p-8 lg:col-span-7">
            <div className="inline-flex items-center gap-2 font-mono text-xs uppercase text-amberaccent">
              <TramFront className="h-4 w-4" /> URBAN PUBLIC TRANSIT
            </div>
            <h2 className="font-heading text-2xl font-bold text-white">METRO RAIL</h2>
            <p className="text-sm leading-relaxed text-silver sm:text-base">
              Delivering precision-engineered electrical and mechanical components tailored
              for urban metro rail infrastructure, where dimensional accuracy, component
              longevity, and strict quality inspection are essential.
            </p>
            <Link href="/request-quote" className="inline-flex items-center gap-1.5 text-xs font-bold uppercase text-amberaccent hover:underline">
              DISCUSS METRO REQUIREMENTS <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="lg:col-span-5">
            <img
              src="/images/metro-infrastructure.webp"
              alt="Metro rail elevated viaduct"
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        {/* Heavy Engineering */}
        <div className="industrial-panel grid overflow-hidden lg:grid-cols-12">
          <div className="lg:col-span-5">
            <img
              src="/images/mechanical-components.webp"
              alt="Heavy engineering precision machined components"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="space-y-4 p-8 lg:col-span-7">
            <div className="inline-flex items-center gap-2 font-mono text-xs uppercase text-amberaccent">
              <Factory className="h-4 w-4" /> INDUSTRIAL INFRASTRUCTURE
            </div>
            <h2 className="font-heading text-2xl font-bold text-white">HEAVY ENGINEERING</h2>
            <p className="text-sm leading-relaxed text-silver sm:text-base">
              Focused on durable, precision-machined mechanical parts and electrical fittings
              built to perform reliably under demanding heavy industrial operating conditions.
            </p>
          </div>
        </div>

        {/* Allied Industrial Sectors (Confirmed Dynamically via Admin Settings) */}
        <div className="industrial-panel p-8">
          <div className="inline-flex items-center gap-2 font-mono text-xs uppercase text-amberaccent">
            <Building2 className="h-4 w-4" /> ALLIED SECTORS
          </div>
          <h2 className="mt-2 font-heading text-2xl font-bold text-white">
            ALLIED INDUSTRIAL SECTORS
          </h2>
          {confirmedSectors.length > 0 ? (
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {confirmedSectors.map((sec, idx) => (
                <div key={idx} className="rounded-lg border border-silver/15 bg-navy-deep/70 p-5">
                  <h3 className="font-heading text-base font-bold text-white">{sec.name}</h3>
                  <p className="mt-2 text-sm text-silver/80">{sec.description}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-3 text-sm text-silver/80">
              In addition to railway, metro rail, and heavy engineering, Precision Spares and
              Tools supports allied engineering applications on a specification-confirmed
              basis. Contact our engineering team to discuss sector-specific component
              requirements.
            </p>
          )}
        </div>
      </section>
    </PublicShell>
  );
}
