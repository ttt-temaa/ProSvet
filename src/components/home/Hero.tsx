"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { useLead } from "@/components/forms/LeadModal";

const slides = [
  { src: "/images/hero/factory-hall.jpg", label: "Производство" },
  { src: "/images/hero/school-classroom.jpg", label: "Школа" },
  { src: "/images/hero/hospital-corridor.jpg", label: "Медицина" },
  { src: "/images/hero/warehouse-aisle.jpg", label: "Склад" },
  { src: "/images/hero/commerce-hall.jpg", label: "Коммерция" },
  { src: "/images/hero/park-dusk.jpg", label: "Парк" },
];

export function Hero() {
  const { open } = useLead();
  const [i, setI] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setI((v) => (v + 1) % slides.length), 5000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <section className="relative min-h-[86dvh] overflow-hidden bg-ink text-white">
      {slides.map((s, idx) => {
        const nearby = Math.abs(idx - i) <= 1 || (i === 0 && idx === slides.length - 1) || (i === slides.length - 1 && idx === 0);
        if (!nearby) return null;
        return (
          <div
            key={s.src}
            className="absolute inset-0 transition-opacity duration-700"
            style={{ opacity: idx === i ? 1 : 0 }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={s.src}
              alt=""
              className="h-full w-full object-cover"
              fetchPriority={idx === 0 ? "high" : "low"}
              loading={idx === 0 ? "eager" : "lazy"}
              decoding={idx === 0 ? "sync" : "async"}
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/45 to-black/20" />
          </div>
        );
      })}
      <div className="relative mx-auto flex min-h-[86dvh] max-w-[1440px] flex-col justify-end px-4 pb-16 pt-28 md:px-8 md:pb-20">
        <p className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-accent">
          Поставки по России и СНГ
        </p>
        <h1 className="max-w-4xl text-4xl font-semibold leading-[1.05] tracking-[-0.04em] md:text-6xl">
          Светотехнические решения любой сложности: от цеха до госучреждения
        </h1>
        <p className="mt-5 max-w-2xl text-base text-white/80 md:text-lg">
          Свет с гарантией 5 лет, который экономит до 70% бюджета и проходит проверки надзорных органов. Подберём под ваше ТЗ оборудование от 10+ российских заводов-партнеров
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button onClick={() => open("kp")}>Получить коммерческое предложение</Button>
          <Button href="/projects" variant="line" className="border-white/30 bg-white/10 text-white hover:bg-white hover:text-ink">
            Посмотреть проекты
          </Button>
        </div>
        <div className="mt-10 flex flex-wrap gap-2">
          {slides.map((s, idx) => (
            <button
              key={s.label}
              onClick={() => setI(idx)}
              className={`rounded-full px-3 py-1 text-xs ${idx === i ? "bg-accent text-ink" : "bg-white/15"}`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
