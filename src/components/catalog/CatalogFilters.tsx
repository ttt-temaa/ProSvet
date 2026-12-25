"use client";

import { useState } from "react";
import { categories } from "@/data/products";
import { brands } from "@/data/brands";
import { BrandLogo } from "@/components/brand/BrandLogo";

export function CatalogFilters({ brand, q }: { brand?: string; q?: string }) {
  const [open, setOpen] = useState(false);
  const body = (
    <div className="grid gap-5 text-sm">
      <fieldset>
        <legend className="mb-2 font-semibold">Категория</legend>
        {categories.map((c) => (
          <a key={c.slug} href={`/catalog/${c.slug}`} className="mb-1 block hover:text-ink">
            {c.short}
          </a>
        ))}
      </fieldset>
      <fieldset>
        <legend className="mb-2 font-semibold">Производитель</legend>
        <div className="grid gap-2">
          <a
            href={q ? `/catalog?q=${encodeURIComponent(q)}` : "/catalog"}
            className={!brand ? "font-semibold text-ink" : "text-muted hover:text-ink"}
          >
            Все заводы
          </a>
          {brands.map((b) => {
            const sp = new URLSearchParams();
            sp.set("brand", b.slug);
            if (q) sp.set("q", q);
            return (
              <a
                key={b.slug}
                href={`/catalog?${sp.toString()}`}
                title={b.name}
                className={`flex h-12 items-center rounded-xl border bg-white px-3 transition hover:border-ink ${
                  brand === b.slug ? "border-ink" : "border-line"
                }`}
              >
                <BrandLogo src={b.logo} name={b.name} size="md" />
              </a>
            );
          })}
        </div>
      </fieldset>
      <p className="text-xs text-muted">
        Каталог синхронизируется с сайтами заводов. PromLED обновляется по дилерскому API, если задан ключ.
      </p>
    </div>
  );

  return (
    <>
      <button className="mb-4 w-full rounded-full bg-ink py-3 text-sm font-semibold text-white lg:hidden" onClick={() => setOpen(true)}>
        Фильтры
      </button>
      <aside className="hidden rounded-3xl bg-soft p-5 lg:block">{body}</aside>
      {open && (
        <div className="fixed inset-0 z-[70] overflow-auto bg-white p-5 lg:hidden">
          <div className="mb-4 flex items-center justify-between">
            <p className="text-lg font-semibold">Фильтры</p>
            <button className="text-3xl" onClick={() => setOpen(false)} aria-label="Закрыть">
              ×
            </button>
          </div>
          {body}
          <button className="mt-6 w-full rounded-full bg-accent py-3 font-semibold text-ink" onClick={() => setOpen(false)}>
            Показать
          </button>
        </div>
      )}
    </>
  );
}
