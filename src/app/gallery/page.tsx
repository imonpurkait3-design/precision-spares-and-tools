import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { PublicShell } from "@/components/layout/PublicShell";
import { GalleryClient, type GalleryItemDTO } from "@/components/gallery/GalleryClient";

export const metadata: Metadata = {
  title: "Gallery",
  description:
    "View photographs and videos of precision electrical and mechanical components, production processes, and quality inspection."
};

export const revalidate = 60;

export default async function GalleryPage() {
  let items: GalleryItemDTO[] = [];
  try {
    items = (await prisma.galleryImage.findMany({
      where: { status: "PUBLISHED" },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }]
    })) as GalleryItemDTO[];
  } catch {
    // Graceful fallback
  }

  return (
    <PublicShell>
      <section className="border-b border-silver/15 bg-navy-deep pb-14 pt-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="tech-badge">MEDIA GALLERY</span>
          <h1 className="mt-4 font-heading text-4xl font-bold text-white sm:text-5xl">
            INDUSTRIAL &amp; PRODUCT GALLERY
          </h1>
          <p className="mt-4 max-w-3xl text-base text-silver">
            Dynamic showcase of published product photography, electrical and mechanical
            components, production processes, and quality inspection visuals.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <GalleryClient items={items} />
      </section>
    </PublicShell>
  );
}
