import type { Metadata } from "next";
import Link from "next/link";
import {
  Cog,
  Zap,
  Wrench,
  Layers,
  SearchCheck,
  ShieldCheck,
  FlaskConical,
  Package
} from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { WorkflowTimeline } from "@/components/manufacturing/WorkflowTimeline";

export const metadata: Metadata = {
  title: "Manufacturing & Capabilities",
  description:
    "Explore the manufacturing workflow, electrical and mechanical component production, inspection, and dispatch capabilities of Precision Spares and Tools."
};

const CAPABILITIES = [
  {
    title: "Precision Manufacturing",
    desc: "Production of exact-specification components designed to meet demanding industrial and transit tolerances.",
    icon: Cog
  },
  {
    title: "Electrical Component Production",
    desc: "Fabrication and assembly of high-grade electrical components for railway and industrial infrastructure.",
    icon: Zap
  },
  {
    title: "Mechanical Component Fabrication",
    desc: "Durable mechanical parts, fittings, and machined assemblies engineered for structural reliability.",
    icon: Wrench
  },
  {
    title: "Material Processing",
    desc: "Controlled preparation and processing of industrial metals, alloys, and engineering materials.",
    icon: Layers
  },
  {
    title: "Component Inspection",
    desc: "Dimensional verification and visual inspection aligned with customer drawings and tolerances.",
    icon: SearchCheck
  },
  {
    title: "Quality Control",
    desc: "Documented quality checkpoints across raw material receipt, in-process work, and final approval.",
    icon: ShieldCheck
  },
  {
    title: "Product Testing",
    desc: "Verification checks supporting functional readiness prior to dispatch, aligned with agreed client specifications.",
    icon: FlaskConical
  },
  {
    title: "Packaging & Dispatch",
    desc: "Protective industrial packaging and coordinated delivery for safe transit to railway depots and plants.",
    icon: Package
  }
];

export default function ManufacturingPage() {
  return (
    <PublicShell>
      <section className="border-b border-silver/15 bg-navy-deep pb-16 pt-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="tech-badge">MANUFACTURING &amp; CAPABILITIES</span>
          <h1 className="mt-4 font-heading text-4xl font-bold text-white sm:text-5xl">
            BUILT ON PRECISION. DRIVEN BY ENGINEERING.
          </h1>
          <p className="mt-4 max-w-3xl text-base text-silver">
            Every stage of production at Precision Spares and Tools is structured around
            technical accuracy, disciplined inspection, and reliable delivery.
          </p>
        </div>
      </section>

      {/* Capabilities Grid */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <h2 className="font-heading text-2xl font-bold text-white sm:text-3xl">
          Core Production &amp; Quality Capabilities
        </h2>
        <p className="mt-2 font-mono text-xs text-silver/65">
          Capability scope is subject to project-specific technical confirmation and drawing review.
        </p>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {CAPABILITIES.map((cap) => {
            const Icon = cap.icon;
            return (
              <div
                key={cap.title}
                className="industrial-panel group p-6 transition hover:border-amberaccent/60"
              >
                <Icon className="h-7 w-7 text-amberaccent" />
                <h3 className="mt-4 font-heading text-base font-bold text-white">
                  {cap.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-silver/80">{cap.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Animated Manufacturing Workflow */}
      <section className="border-t border-silver/10 bg-navy-deep py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="tech-badge">END-TO-END PROCESS</span>
          <h2 className="mt-4 font-heading text-3xl font-bold text-white">
            MANUFACTURING WORKFLOW
          </h2>
          <p className="mt-2 font-mono text-xs uppercase tracking-wider text-amberaccent">
            SPECIFICATIONS → MATERIAL SELECTION → MANUFACTURING → QUALITY INSPECTION → FINAL PRODUCT → DISPATCH
          </p>

          <div className="mt-10">
            <WorkflowTimeline />
          </div>

          <div className="mt-12 text-center">
            <Link href="/request-quote" className="btn-primary">
              SUBMIT DRAWINGS FOR PRODUCTION REVIEW
            </Link>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
