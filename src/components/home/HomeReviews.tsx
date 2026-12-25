"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { reviews } from "@/data/reviews";
import { Container, H2, Section } from "@/components/ui/Container";

export function HomeReviews() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLButtonElement | null>(null);
  const open = openIndex !== null ? reviews[openIndex] : null;

  useEffect(() => {
    if (openIndex === null) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpenIndex(null);
    }
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
      openerRef.current?.focus();
    };
  }, [openIndex]);

  function openLetter(index: number, opener: HTMLButtonElement) {
    openerRef.current = opener;
    setOpenIndex(index);
  }

  return (
    <Section className="bg-soft">
      <Container>
        <H2>Отзывы наших клиентов</H2>
        <div className="mt-8 grid gap-4 md:grid-cols-3 md:gap-5">
          {reviews.map((review, index) => (
            <article key={review.slug} className="flex min-w-0 flex-col rounded-3xl bg-white p-6">
              <h3 className="text-lg font-semibold tracking-[-0.03em]">{review.organization}</h3>
              <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-muted md:text-[15px] md:leading-7">
                {review.quote}
              </blockquote>
              <footer className="mt-6 grid grid-cols-[minmax(0,1fr)_88px] items-start gap-3 border-t border-line pt-4 md:grid-cols-[minmax(0,1fr)_96px]">
                <div className="min-w-0">
                  <p className="text-sm font-semibold">{review.signer}</p>
                  <p className="mt-0.5 text-xs text-muted">{review.role}</p>
                  <button
                    type="button"
                    className="mt-3 text-sm underline underline-offset-4 hover:text-muted"
                    aria-label={`Читать письмо полностью — ${review.organization}`}
                    onClick={(event) => openLetter(index, event.currentTarget)}
                  >
                    Читать полностью
                  </button>
                </div>
                <button
                  type="button"
                  className="justify-self-end"
                  aria-label={`Читать письмо полностью — ${review.organization}`}
                  onClick={(event) => openLetter(index, event.currentTarget)}
                >
                  <Image
                    src={review.thumb}
                    alt={`Миниатюра благодарственного письма — ${review.organization}`}
                    width={96}
                    height={136}
                    className="h-auto w-full rounded-sm border border-line bg-white object-contain shadow-sm transition hover:-translate-y-0.5"
                  />
                </button>
              </footer>
            </article>
          ))}
        </div>
      </Container>

      {open && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Благодарственное письмо — ${open.organization}`}
        >
          <button
            type="button"
            className="absolute inset-0 bg-black/45 backdrop-blur-sm"
            aria-label="Закрыть письмо"
            onClick={() => setOpenIndex(null)}
          />
          <div className="relative z-10 max-h-[88dvh] max-w-[86vw] overflow-auto rounded-lg bg-white shadow-2xl">
            <button
              ref={closeRef}
              type="button"
              className="absolute right-2 top-2 z-10 grid h-9 w-9 place-items-center rounded-full border border-line bg-white/90 text-2xl leading-none text-ink"
              aria-label="Закрыть письмо"
              onClick={() => setOpenIndex(null)}
            >
              ×
            </button>
            <Image
              src={open.preview}
              alt={`Благодарственное письмо — ${open.organization}`}
              width={1400}
              height={1981}
              className="h-auto max-h-[88dvh] w-[min(560px,84vw)] object-contain"
              priority
            />
          </div>
        </div>
      )}
    </Section>
  );
}
