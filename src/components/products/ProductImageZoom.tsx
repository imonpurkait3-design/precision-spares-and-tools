"use client";

import { useState } from "react";
import { ZoomIn, X } from "lucide-react";

interface ProductImageItem {
  id: string;
  url: string;
  altText: string;
  isIllustrative: boolean;
}

export function ProductImageZoom({
  images,
  productName
}: {
  images: ProductImageItem[];
  productName: string;
}) {
  const safeImages =
    images.length > 0
      ? images
      : [
          {
            id: "fallback",
            url: "/images/mechanical-components.webp",
            altText: productName,
            isIllustrative: true
          }
        ];
  const [activeIdx, setActiveIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const current = safeImages[activeIdx] || safeImages[0];

  return (
    <div className="space-y-4">
      <div className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-silver/15 bg-navy-deep">
        <img
          src={current.url}
          alt={current.altText || productName}
          className="h-full w-full cursor-zoom-in object-cover transition-transform duration-500 group-hover:scale-105"
          onClick={() => setLightboxOpen(true)}
        />
        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          aria-label="Zoom product photograph"
          className="absolute right-3 top-3 rounded-lg bg-navy/85 p-2 text-white backdrop-blur transition hover:bg-amberaccent hover:text-navy"
        >
          <ZoomIn className="h-5 w-5" />
        </button>
        {current.isIllustrative && (
          <span className="absolute bottom-3 left-3 rounded bg-black/75 px-2.5 py-1 font-mono text-[11px] text-silver">
            Illustrative visual — verify technical specifications with our team
          </span>
        )}
      </div>

      {safeImages.length > 1 && (
        <div className="grid grid-cols-4 gap-3">
          {safeImages.map((img, i) => (
            <button
              key={img.id}
              type="button"
              onClick={() => setActiveIdx(i)}
              className={`overflow-hidden rounded-lg border transition ${
                i === activeIdx
                  ? "border-amberaccent ring-2 ring-amberaccent/40"
                  : "border-silver/15 opacity-75 hover:opacity-100"
              }`}
            >
              <img
                src={img.url}
                alt={img.altText || `${productName} view ${i + 1}`}
                className="aspect-[4/3] w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}

      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            aria-label="Close zoom preview"
            onClick={() => setLightboxOpen(false)}
            className="absolute right-6 top-6 rounded-full bg-navy p-2.5 text-white hover:bg-amberaccent hover:text-navy"
          >
            <X className="h-6 w-6" />
          </button>
          <img
            src={current.url}
            alt={current.altText || productName}
            className="max-h-[88vh] max-w-[92vw] rounded-lg object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
