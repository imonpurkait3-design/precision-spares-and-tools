"use client";

import { useState } from "react";
import { X, ZoomIn, PlayCircle } from "lucide-react";

const GALLERY_CATEGORIES = [
  "All",
  "Product Photography",
  "Electrical Components",
  "Mechanical Components",
  "Manufacturing Facility",
  "Industrial Machinery",
  "Quality Inspection",
  "Production Processes",
  "Finished Products"
];

export interface GalleryItemDTO {
  id: string;
  title: string;
  caption: string | null;
  category: string;
  mediaType: "IMAGE" | "VIDEO";
  url: string;
  thumbnailUrl: string | null;
  altText: string;
  isIllustrative: boolean;
}

export function GalleryClient({ items }: { items: GalleryItemDTO[] }) {
  const [activeCategory, setActiveCategory] = useState("All");
  const [selected, setSelected] = useState<GalleryItemDTO | null>(null);

  const filtered =
    activeCategory === "All"
      ? items
      : items.filter((item) => item.category === activeCategory);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap gap-2">
        {GALLERY_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setActiveCategory(cat)}
            className={`rounded-full border px-4 py-2 text-xs font-semibold tracking-wider transition ${
              activeCategory === cat
                ? "border-amberaccent bg-amberaccent text-navy"
                : "border-silver/20 bg-navy-light/50 text-silver hover:border-silver/50"
            }`}
          >
            {cat.toUpperCase()}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="industrial-panel p-12 text-center">
          <p className="font-heading text-lg font-semibold text-white">
            Gallery Media Ready for Publication
          </p>
          <p className="mt-2 text-sm text-silver/75">
            Published photographs and facility videos added in the Administrator Gallery
            Management module automatically appear here.
          </p>
        </div>
      ) : (
        <div className="columns-1 gap-5 space-y-5 sm:columns-2 lg:columns-3">
          {filtered.map((item) => (
            <div
              key={item.id}
              onClick={() => setSelected(item)}
              className="group relative cursor-pointer break-inside-avoid overflow-hidden rounded-xl border border-silver/15 bg-graphite transition hover:border-amberaccent/60"
            >
              {item.mediaType === "VIDEO" ? (
                <div className="relative aspect-video bg-navy-deep">
                  <video
                    src={item.url}
                    poster={item.thumbnailUrl || undefined}
                    muted
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-navy/40">
                    <PlayCircle className="h-12 w-12 text-amberaccent" />
                  </div>
                </div>
              ) : (
                <img
                  src={item.url}
                  alt={item.altText || item.title}
                  loading="lazy"
                  className="w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              )}
              <div className="p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-amberaccent">
                    {item.category}
                  </span>
                  <ZoomIn className="h-4 w-4 text-silver/60 group-hover:text-white" />
                </div>
                <h3 className="mt-1 font-heading text-sm font-semibold text-white">
                  {item.title}
                </h3>
                {item.caption && (
                  <p className="mt-1 text-xs text-silver/75">{item.caption}</p>
                )}
                {item.isIllustrative && (
                  <p className="mt-2 font-mono text-[10px] text-silver/50">
                    Illustrative Visual
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
          onClick={() => setSelected(null)}
        >
          <button
            type="button"
            aria-label="Close gallery lightbox"
            onClick={() => setSelected(null)}
            className="absolute right-6 top-6 rounded-full bg-navy p-2.5 text-white hover:bg-amberaccent hover:text-navy"
          >
            <X className="h-6 w-6" />
          </button>
          <div
            className="max-w-5xl space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            {selected.mediaType === "VIDEO" ? (
              <video
                src={selected.url}
                controls
                autoPlay
                className="max-h-[78vh] w-full rounded-lg"
              />
            ) : (
              <img
                src={selected.url}
                alt={selected.altText || selected.title}
                className="max-h-[78vh] w-auto rounded-lg object-contain"
              />
            )}
            <div className="text-center">
              <p className="font-heading text-lg font-semibold text-white">
                {selected.title}
              </p>
              {selected.caption && (
                <p className="text-sm text-silver/80">{selected.caption}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
