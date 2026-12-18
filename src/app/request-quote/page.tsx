import type { Metadata } from "next";
import { Suspense } from "react";
import { PublicShell } from "@/components/layout/PublicShell";
import { QuoteFormClient } from "@/components/forms/QuoteFormClient";

export const metadata: Metadata = {
  title: "Request a Quote (B2B RFQ)",
  description:
    "Submit a formal B2B quotation request with technical specifications, quantity, delivery location, and reference drawings to Precision Spares and Tools."
};

export default function RequestQuotePage() {
  return (
    <PublicShell>
      <section className="border-b border-silver/15 bg-navy-deep pb-14 pt-32">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <span className="tech-badge">B2B QUOTATION SYSTEM</span>
          <h1 className="mt-4 font-heading text-4xl font-bold text-white sm:text-5xl">
            REQUEST A QUOTE
          </h1>
          <p className="mt-4 text-base text-silver">
            Provide your component requirements, technical specifications, quantity, and
            optional reference drawings. Every submission receives a unique tracked RFQ
            reference number.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <Suspense fallback={<div className="industrial-panel h-96 animate-pulse" />}>
          <QuoteFormClient />
        </Suspense>
      </section>
    </PublicShell>
  );
}
