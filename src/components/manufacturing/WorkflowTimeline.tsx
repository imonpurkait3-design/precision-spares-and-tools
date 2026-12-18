"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  FileSpreadsheet,
  Layers,
  Cog,
  Microscope,
  PackageCheck,
  Truck
} from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const STEPS = [
  {
    code: "01",
    title: "SPECIFICATIONS",
    desc: "Review of technical drawings, dimensional tolerances, material grades, and operational standards.",
    icon: FileSpreadsheet
  },
  {
    code: "02",
    title: "MATERIAL SELECTION",
    desc: "Sourcing and verification of industrial-grade metals, alloys, and electrical insulation materials.",
    icon: Layers
  },
  {
    code: "03",
    title: "MANUFACTURING",
    desc: "Precision machining, electrical assembly, and mechanical fabrication executed to exact tolerances.",
    icon: Cog
  },
  {
    code: "04",
    title: "QUALITY INSPECTION",
    desc: "Multi-stage dimensional checks, visual inspection, and functional verification protocols.",
    icon: Microscope
  },
  {
    code: "05",
    title: "FINAL PRODUCT",
    desc: "Component finishing, protective surface conditioning, identification marking, and sign-off.",
    icon: PackageCheck
  },
  {
    code: "06",
    title: "DISPATCH",
    desc: "Industrial protective packaging and coordinated logistics for timely delivery to rail and plant sites.",
    icon: Truck
  }
];

export function WorkflowTimeline() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || !containerRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from(".workflow-card", {
        y: 30,
        opacity: 0,
        duration: 0.7,
        stagger: 0.12,
        ease: "power2.out",
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top 80%"
        }
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={containerRef} className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      {STEPS.map((step) => {
        const Icon = step.icon;
        return (
          <div
            key={step.code}
            className="workflow-card group relative rounded-xl border border-silver/15 bg-graphite/90 p-6 transition-all duration-300 hover:border-amberaccent/60 hover:-translate-y-1"
          >
            <div className="mb-4 flex items-center justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-steel/40 text-amberaccent transition-colors group-hover:bg-amberaccent group-hover:text-navy">
                <Icon className="h-5 w-5" />
              </div>
              <span className="font-mono text-xs font-semibold text-silver/50">
                STAGE {step.code}
              </span>
            </div>
            <h3 className="font-heading text-base font-bold tracking-wide text-white">
              {step.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-silver/80">{step.desc}</p>
          </div>
        );
      })}
    </div>
  );
}
