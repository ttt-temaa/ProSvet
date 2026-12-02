"use client";

import { useState } from "react";

export function CatalogMedia({
  src,
  alt,
  className = "h-full w-full object-contain p-6",
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={failed || !src ? "/images/catalog-placeholder.svg" : src}
      alt={alt}
      className={className}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}

export function ProductGallery({ images, alt }: { images: string[]; alt: string }) {
  const list = (images.length ? images : ["/images/catalog-placeholder.svg"]).slice(0, 8);
  const [active, setActive] = useState(0);
  return (
    <div>
      <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-soft">
        <CatalogMedia src={list[active]} alt={alt} />
      </div>
      {list.length > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto">
          {list.map((src, i) => (
            <button
              key={src + i}
              type="button"
              onClick={() => setActive(i)}
              className={`relative h-16 w-20 shrink-0 overflow-hidden rounded-xl border ${
                i === active ? "border-ink" : "border-line"
              } bg-soft`}
            >
              <CatalogMedia src={src} alt="" className="h-full w-full object-contain p-1" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
