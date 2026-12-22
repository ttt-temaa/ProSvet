"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

export function SearchBox({ className, onNavigate }: { className?: string; onNavigate?: () => void }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [results, setResults] = useState<{ href: string; title: string; meta: string }[]>([]);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    const query = q.trim();
    if (query.length < 2) {
      setResults([]);
      setTotal(0);
      return;
    }
    const t = setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(query)}`)
        .then((r) => r.json())
        .then((d) => {
          setResults(d.items ?? []);
          setTotal(d.total ?? 0);
        })
        .catch(() => {
          setResults([]);
          setTotal(0);
        });
    }, 180);
    return () => clearTimeout(t);
  }, [q]);

  const catalogHref = `/catalog?q=${encodeURIComponent(q.trim())}`;

  function goCatalog() {
    if (q.trim().length < 2) return;
    onNavigate?.();
    setQ("");
    router.push(catalogHref);
  }

  return (
    <div className={cn("relative hidden w-40 xl:block xl:w-48", className)}>
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            goCatalog();
          }
        }}
        placeholder="Поиск товара"
        aria-label="Поиск товара"
        className="w-full rounded-full border border-line bg-soft px-4 py-2 text-sm outline-none focus:border-ink"
      />
      {(results.length > 0 || total > 0) && q.trim().length >= 2 && (
        <div className="absolute top-[calc(100%+6px)] z-50 max-h-[70vh] w-[min(22rem,calc(100vw-2rem))] overflow-auto rounded-2xl border border-line bg-white p-2 shadow-xl">
          {results.map((r) => (
            <Link
              key={r.href}
              href={r.href}
              onClick={() => {
                setQ("");
                onNavigate?.();
              }}
              className="block rounded-xl px-3 py-2 hover:bg-soft"
            >
              <p className="text-sm font-medium">{r.title}</p>
              <p className="text-xs text-muted">{r.meta}</p>
            </Link>
          ))}
          <Link
            href={catalogHref}
            onClick={() => {
              setQ("");
              onNavigate?.();
            }}
            className="mt-1 block rounded-xl px-3 py-2 text-sm font-semibold text-ink hover:bg-accent"
          >
            {total > results.length ? `Все ${total} позиций в каталоге` : "Открыть каталог по запросу"}
          </Link>
        </div>
      )}
    </div>
  );
}
