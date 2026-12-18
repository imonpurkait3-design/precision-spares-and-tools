import type { Metadata } from "next";
import { PublicShell } from "@/components/layout/PublicShell";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Privacy Policy for Precision Spares and Tools detailing how corporate enquiry, quotation, and technical drawing data is handled."
};

export default function PrivacyPolicyPage() {
  return (
    <PublicShell>
      <section className="border-b border-silver/15 bg-navy-deep pb-14 pt-32">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <span className="tech-badge">LEGAL &amp; COMPLIANCE</span>
          <h1 className="mt-4 font-heading text-4xl font-bold text-white">
            PRIVACY POLICY
          </h1>
          <p className="mt-3 font-mono text-xs text-silver/70">
            PRECISION SPARES AND TOOLS
          </p>
        </div>
      </section>

      <article className="mx-auto max-w-4xl space-y-6 px-4 py-14 text-sm leading-relaxed text-silver sm:px-6 sm:text-base lg:px-8">
        <section className="space-y-2">
          <h2 className="font-heading text-xl font-bold text-white">
            1. Information We Collect
          </h2>
          <p>
            When you submit a contact enquiry or B2B quotation request through our website,
            Precision Spares and Tools collects the contact details, organization name,
            component specifications, delivery location, and any reference drawings you
            voluntarily provide.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-heading text-xl font-bold text-white">
            2. How We Use Business Information
          </h2>
          <p>
            Submitted information is used strictly to evaluate technical requirements,
            prepare commercial quotations, coordinate order fulfillment, respond to client
            communications, and maintain internal audit records. We do not sell or rent
            client contact details or technical drawings to third parties.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-heading text-xl font-bold text-white">
            3. Confidentiality of Technical Drawings
          </h2>
          <p>
            Engineering drawings, CAD references, and specification documents uploaded
            through our Request a Quote system are stored securely with restricted
            administrative access and used solely for quoting and manufacturing evaluation.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-heading text-xl font-bold text-white">
            4. Cookies &amp; Security
          </h2>
          <p>
            Our website uses essential cookies strictly for session security and
            administrative authentication. Public visitors are not tracked with intrusive
            third-party advertising trackers.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-heading text-xl font-bold text-white">
            5. Data Retention &amp; Contact
          </h2>
          <p>
            To request correction or removal of your business enquiry records, please reach
            out via our official Contact Us page.
          </p>
        </section>
      </article>
    </PublicShell>
  );
}
