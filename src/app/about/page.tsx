import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck, Target, Compass, CheckCircle2 } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { PublicShell } from "@/components/layout/PublicShell";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about Precision Spares and Tools — our vision, mission, core values, quality philosophy, and commitment to Indian Railways and Metro Rail infrastructure."
};

const CORE_VALUES = [
  { name: "Precision", desc: "Exact dimensional and technical conformity across every component." },
  { name: "Quality", desc: "Uncompromising inspection discipline from raw material to finished dispatch." },
  { name: "Reliability", desc: "Components built for sustained performance in demanding transit and industrial duty." },
  { name: "Integrity", desc: "Transparent communication, factual representation, and accountable execution." },
  { name: "Innovation", desc: "Continuous refinement of tooling, processes, and engineering execution." },
  { name: "Customer Satisfaction", desc: "Responsive partnership focused on specification accuracy and timely delivery." }
];

export default async function AboutPage() {
  let milestones: Array<{ year: string; title: string; detail: string }> = [];
  let certifications: Array<{ name: string; issuer: string; reference?: string }> = [];

  try {
    const settings = await prisma.websiteSetting.findUnique({ where: { id: "default" } });
    if (Array.isArray(settings?.companyMilestones)) {
      milestones = settings.companyMilestones as typeof milestones;
    }
    if (Array.isArray(settings?.certifications)) {
      certifications = settings.certifications as typeof certifications;
    }
  } catch {
    // Graceful fallback
  }

  return (
    <PublicShell>
      <section className="relative border-b border-silver/15 bg-navy-deep pb-16 pt-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="tech-badge">ABOUT PRECISION SPARES AND TOOLS</span>
          <h1 className="mt-4 max-w-4xl font-heading text-4xl font-bold text-white sm:text-5xl">
            ENGINEERING RELIABILITY FOR RAILWAYS &amp; HEAVY INDUSTRY
          </h1>
          <p className="mt-5 max-w-3xl text-base leading-relaxed text-silver">
            Precision Spares and Tools is a dependable engineering and manufacturing partner
            delivering high-grade electrical and mechanical components for Indian Railways,
            Metro Rail networks, and allied industrial sectors.
          </p>
        </div>
      </section>

      {/* Company Overview & Story */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-2">
          <div className="space-y-5">
            <h2 className="font-heading text-2xl font-bold text-white">Company Overview</h2>
            <p className="text-sm leading-relaxed text-silver sm:text-base">
              Precision Spares and Tools is a trusted manufacturer of high-grade electrical
              and mechanical components, specializing in precision-engineered materials for
              heavy industry and public transit infrastructure. We proudly support the
              backbone of modern transportation by supplying durable, exact-specification
              spares and tools to Indian Railways, Metro Rail networks, and allied
              engineering sectors.
            </p>
            <h2 className="pt-4 font-heading text-2xl font-bold text-white">Company Story</h2>
            <p className="text-sm leading-relaxed text-silver sm:text-base">
              Built on a foundation of technical accuracy and strict quality control, every
              component we produce is engineered to perform reliably under demanding
              operational conditions. We combine manufacturing expertise with a commitment to
              timely delivery—helping keep critical rail and industrial systems running
              safely and efficiently.
            </p>
          </div>

          <div className="overflow-hidden rounded-2xl border border-silver/15 bg-graphite">
            <img
              src="/images/mechanical-components.webp"
              alt="Precision-engineered industrial components"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Vision & Mission */}
      <section className="border-y border-silver/10 bg-navy-deep py-20">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 md:grid-cols-2 lg:px-8">
          <div className="industrial-panel p-8">
            <Compass className="h-8 w-8 text-amberaccent" />
            <h2 className="mt-4 font-heading text-2xl font-bold text-white">Our Vision</h2>
            <p className="mt-3 text-base leading-relaxed text-silver-light">
              &ldquo;To contribute to the advancement of railway and industrial infrastructure
              through precision-engineered components and dependable manufacturing
              solutions.&rdquo;
            </p>
          </div>
          <div className="industrial-panel p-8">
            <Target className="h-8 w-8 text-amberaccent" />
            <h2 className="mt-4 font-heading text-2xl font-bold text-white">Our Mission</h2>
            <p className="mt-3 text-base leading-relaxed text-silver-light">
              &ldquo;To consistently deliver high-quality electrical and mechanical components
              through technical accuracy, strict quality control, and timely delivery.&rdquo;
            </p>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <span className="tech-badge">GUIDING PRINCIPLES</span>
        <h2 className="mt-4 font-heading text-3xl font-bold text-white">Core Values</h2>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {CORE_VALUES.map((v) => (
            <div key={v.name} className="industrial-panel p-6">
              <CheckCircle2 className="h-5 w-5 text-amberaccent" />
              <h3 className="mt-3 font-heading text-lg font-bold text-white">{v.name}</h3>
              <p className="mt-2 text-sm text-silver/80">{v.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Engineering Expertise, Quality Philosophy & Commitment */}
      <section className="border-t border-silver/10 bg-navy-deep py-20">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-3 lg:px-8">
          <div className="industrial-panel p-7">
            <h3 className="font-heading text-xl font-bold text-white">Engineering Expertise</h3>
            <p className="mt-3 text-sm leading-relaxed text-silver/80">
              Dedicated technical execution across electrical and mechanical component
              production, supporting exact drawings, material specifications, and heavy-duty
              industrial applications.
            </p>
          </div>
          <div className="industrial-panel p-7">
            <h3 className="font-heading text-xl font-bold text-white">Quality Philosophy</h3>
            <p className="mt-3 text-sm leading-relaxed text-silver/80">
              Quality control is enforced at every stage—from incoming material verification
              through dimensional inspection and pre-dispatch checks—to uphold operational
              safety and reliability.
            </p>
          </div>
          <div className="industrial-panel p-7">
            <h3 className="font-heading text-xl font-bold text-white">Company Commitment</h3>
            <p className="mt-3 text-sm leading-relaxed text-silver/80">
              We stand behind technical accuracy, transparent communication, and dependable
              delivery schedules for Indian Railways, Metro Rail networks, and industrial
              partners.
            </p>
          </div>
        </div>

        {/* Dynamic Verified Milestones & Certifications (only displayed when supplied via Admin Settings) */}
        {(milestones.length > 0 || certifications.length > 0) && (
          <div className="mx-auto mt-14 max-w-7xl space-y-12 px-4 sm:px-6 lg:px-8">
            {milestones.length > 0 && (
              <div>
                <h2 className="font-heading text-2xl font-bold text-white">Company Milestones</h2>
                <div className="mt-6 grid gap-5 md:grid-cols-3">
                  {milestones.map((m, idx) => (
                    <div key={idx} className="industrial-panel p-6">
                      <span className="font-mono text-sm font-bold text-amberaccent">{m.year}</span>
                      <h3 className="mt-2 font-heading text-base font-bold text-white">{m.title}</h3>
                      <p className="mt-1.5 text-sm text-silver/80">{m.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {certifications.length > 0 && (
              <div>
                <h2 className="font-heading text-2xl font-bold text-white">
                  Verified Certifications
                </h2>
                <div className="mt-6 grid gap-5 md:grid-cols-3">
                  {certifications.map((c, idx) => (
                    <div key={idx} className="industrial-panel flex items-start gap-3 p-6">
                      <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-amberaccent" />
                      <div>
                        <p className="font-heading text-sm font-bold text-white">{c.name}</p>
                        <p className="text-xs text-silver/80">{c.issuer}</p>
                        {c.reference && (
                          <p className="mt-1 font-mono text-[11px] text-silver/60">{c.reference}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        <div className="mx-auto mt-14 max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <Link href="/request-quote" className="btn-primary">
            PARTNER WITH OUR ENGINEERING TEAM
          </Link>
        </div>
      </section>
    </PublicShell>
  );
}
