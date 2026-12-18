"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, ChevronDown, ShieldCheck } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

export function HeroSection({ heroVideoUrl }: { heroVideoUrl?: string | null }) {
  const sectionRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from(".hero-reveal", {
        y: 36,
        opacity: 0,
        duration: 0.9,
        stagger: 0.14,
        ease: "power3.out"
      });

      if (bgRef.current) {
        gsap.to(bgRef.current, {
          yPercent: 16,
          scale: 1.08,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: "bottom top",
            scrub: true
          }
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-navy pt-20"
    >
      {/* Background Video or Cinematic Industrial Backdrop with Parallax */}
      <div ref={bgRef} className="absolute inset-0 -z-0 scale-105 will-change-transform">
        {heroVideoUrl ? (
          <video
            autoPlay
            muted
            loop
            playsInline
            poster="/images/hero-railway-cnc.webp"
            className="h-full w-full object-cover"
          >
            <source src={heroVideoUrl} type="video/mp4" />
          </video>
        ) : (
          <img
            src="/images/hero-railway-cnc.webp"
            alt="Modern railway locomotive and precision CNC machining facility"
            className="h-full w-full object-cover"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-navy/85 via-navy/75 to-navy" />
        <div className="absolute inset-0 bg-metallic-grid bg-grid-48 opacity-40" />
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-4 py-24 text-center sm:px-6 lg:px-8">
        <div className="hero-reveal mb-6 inline-flex items-center gap-2 rounded-full border border-silver/25 bg-navy-light/70 px-4 py-1.5 backdrop-blur-md">
          <ShieldCheck className="h-4 w-4 text-amberaccent" />
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-silver-light">
            PRECISION SPARES AND TOOLS • RAILWAY &amp; INDUSTRIAL ENGINEERING
          </span>
        </div>

        <h1 className="hero-reveal mx-auto max-w-5xl font-heading text-4xl font-bold leading-[1.08] tracking-tight text-white sm:text-5xl md:text-6xl lg:text-7xl">
          ENGINEERED WITH PRECISION.{" "}
          <span className="bg-gradient-to-r from-white via-silver-light to-amberaccent bg-clip-text text-transparent">
            BUILT FOR PERFORMANCE.
          </span>
        </h1>

        <p className="hero-reveal mx-auto mt-7 max-w-3xl text-base leading-relaxed text-silver sm:text-lg md:text-xl">
          Delivering high-grade electrical and mechanical components for Indian Railways,
          Metro Rail networks, and critical industrial infrastructure.
        </p>

        <div className="hero-reveal mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link href="/products" className="btn-primary w-full sm:w-auto">
            EXPLORE OUR PRODUCTS
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link href="/request-quote" className="btn-secondary w-full sm:w-auto">
            REQUEST A QUOTE
          </Link>
        </div>
      </div>

      {/* Animated Scroll Indicator */}
      <a
        href="#company-intro"
        aria-label="Scroll to company introduction"
        className="absolute bottom-8 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-1.5 text-silver/70 transition hover:text-amberaccent"
      >
        <span className="font-mono text-[10px] uppercase tracking-[0.25em]">SCROLL</span>
        <ChevronDown className="h-5 w-5 animate-bounce" />
      </a>
    </section>
  );
}
