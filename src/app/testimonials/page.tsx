import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { PublicShell } from "@/components/layout/PublicShell";
import {
  TestimonialSlider,
  type TestimonialDTO
} from "@/components/testimonials/TestimonialSlider";

export const metadata: Metadata = {
  title: "Testimonials",
  description:
    "Genuine verified industrial client feedback on product quality, technical accuracy, and delivery experience from Precision Spares and Tools."
};

export const revalidate = 60;

export default async function TestimonialsPage() {
  let items: TestimonialDTO[] = [];
  try {
    items = await prisma.testimonial.findMany({
      where: { status: "PUBLISHED" },
      orderBy: [{ featured: "desc" }, { sortOrder: "asc" }, { createdAt: "desc" }]
    });
  } catch {
    // Graceful fallback
  }

  return (
    <PublicShell>
      <section className="border-b border-silver/15 bg-navy-deep pb-14 pt-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="tech-badge">CLIENT FEEDBACK</span>
          <h1 className="mt-4 font-heading text-4xl font-bold text-white sm:text-5xl">
            CLIENT TESTIMONIALS
          </h1>
          <p className="mt-4 max-w-3xl text-base text-silver">
            Authentic feedback from industrial and railway partners regarding component
            quality, technical conformity, delivery timeliness, and long-term business
            relationships.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <TestimonialSlider items={items} />

        <div className="mt-14 text-center">
          <Link href="/contact" className="btn-secondary">
            SHARE YOUR FEEDBACK WITH OUR TEAM
          </Link>
        </div>
      </section>
    </PublicShell>
  );
}
