"use client";

import { useEffect, useState } from "react";
import { auditShowcaseSlides } from "@/data/services";

export function AuditShowcase() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => setI((v) => (v + 1) % auditShowcaseSlides.length), 5000);
    return () => window.clearInterval(id);
  }, [paused]);

  const slide = auditShowcaseSlides[i];

  return (
    <div
      className="min-w-0"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="relative overflow-hidden rounded-[1.25rem] bg-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={slide.src} alt={slide.alt} className="aspect-[16/10] w-full object-cover" />
      </div>
      <div className="mt-3 flex items-start justify-between gap-3">
        <p className="text-[11px] leading-snug text-muted">
          <span className="block">{slide.caption}</span>
          <span className="block">{slide.note}</span>
        </p>
        <div className="mt-1 flex shrink-0 gap-1.5" role="tablist" aria-label="Фотографии аудита">
          {auditShowcaseSlides.map((s, idx) => (
            <button
              key={s.src}
              type="button"
              role="tab"
              aria-selected={idx === i}
              aria-label={`${idx + 1}-я фотография`}
              onClick={() => setI(idx)}
              className={`h-1.5 w-1.5 rounded-full ${idx === i ? "bg-ink" : "bg-ink/25"}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
