"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

export function PlanCompare() {
  const [split, setSplit] = useState(50);
  const [zoomed, setZoomed] = useState(false);

  return (
    <div className="rounded-[1.75rem] bg-soft p-4 md:p-6">
      <div className="mb-3 flex items-start justify-between gap-3 text-sm font-semibold">
        <p>Исходный чертёж (АР)</p>
        <p className="text-right">Готовый план освещения</p>
      </div>
      <div className="overflow-auto rounded-2xl bg-white">
        <div
          className={cn("relative aspect-[2200/1556] overflow-hidden bg-white", zoomed ? "w-[180%] md:w-[180%]" : "w-full")}
          style={{ ["--split" as string]: `${split}%` }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/designers/plan-after.webp"
            alt="Готовый план освещения"
            className="absolute inset-0 h-full w-full object-contain"
            style={{ transformOrigin: "top left", transform: "translate(0.0430614%, -1.446892%) scale(0.9910898556, 0.9907666219)" }}
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/designers/plan-overlay.svg"
            alt=""
            aria-hidden
            className="pointer-events-none absolute inset-0 h-full w-full"
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/designers/plan-before.webp"
            alt="Исходный чертёж АР"
            className="absolute inset-0 h-full w-full object-contain"
            style={{ clipPath: `inset(0 calc(100% - ${split}%) 0 0)` }}
          />
          <div
            aria-hidden
            className="pointer-events-none absolute top-0 bottom-0 z-10 w-0.5 bg-ink"
            style={{ left: `${split}%` }}
          >
            <span className="absolute top-1/2 left-1/2 grid h-8 w-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-ink bg-white text-sm">
              ↔
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={split}
            aria-label="Сравнение исходного и готового чертежей"
            className="absolute inset-0 z-20 h-full w-full cursor-ew-resize opacity-0"
            onChange={(e) => setSplit(Number(e.target.value))}
          />
        </div>
      </div>
      <div className="mt-3 flex justify-center">
        <button
          type="button"
          aria-pressed={zoomed}
          onClick={() => setZoomed((v) => !v)}
          className="rounded-full border border-line bg-white px-4 py-2 text-sm font-medium"
        >
          {zoomed ? "Уменьшить" : "Увеличить"}
        </button>
      </div>
    </div>
  );
}
