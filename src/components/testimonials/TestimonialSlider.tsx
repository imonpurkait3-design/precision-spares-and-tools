"use client";

import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import { Quote } from "lucide-react";

export interface TestimonialDTO {
  id: string;
  clientName: string;
  designation: string | null;
  companyName: string;
  sector: string | null;
  quote: string;
  category: string;
}

export function TestimonialSlider({ items }: { items: TestimonialDTO[] }) {
  if (items.length === 0) {
    return (
      <div className="industrial-panel p-10 text-center">
        <Quote className="mx-auto mb-4 h-9 w-9 text-amberaccent/80" />
        <h3 className="font-heading text-xl font-bold text-white">
          Verified Industrial Client Feedback
        </h3>
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-silver/80">
          Precision Spares and Tools publishes only genuine, verified feedback from
          railway, metro rail, and industrial engineering partners. Client testimonials
          will appear here as they are approved and published through our administrative
          verification process.
        </p>
      </div>
    );
  }

  return (
    <Swiper
      modules={[Autoplay, Pagination]}
      spaceBetween={24}
      slidesPerView={1}
      breakpoints={{ 768: { slidesPerView: 2 }, 1024: { slidesPerView: 3 } }}
      autoplay={{ delay: 5500, disableOnInteraction: false }}
      pagination={{ clickable: true }}
      className="pb-12"
    >
      {items.map((item) => (
        <SwiperSlide key={item.id}>
          <div className="industrial-panel flex h-full flex-col justify-between p-6">
            <div>
              <span className="tech-badge mb-4">{item.category}</span>
              <p className="text-sm leading-relaxed text-silver-light">
                &ldquo;{item.quote}&rdquo;
              </p>
            </div>
            <div className="mt-6 border-t border-silver/15 pt-4">
              <p className="font-heading text-sm font-bold text-white">
                {item.clientName}
              </p>
              <p className="text-xs text-silver/75">
                {[item.designation, item.companyName].filter(Boolean).join(" • ")}
              </p>
              {item.sector && (
                <p className="mt-1 font-mono text-[10px] uppercase tracking-widest text-amberaccent">
                  {item.sector}
                </p>
              )}
            </div>
          </div>
        </SwiperSlide>
      ))}
    </Swiper>
  );
}
