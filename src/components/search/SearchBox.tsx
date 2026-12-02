"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export function SearchBox() {
  const [q, setQ] = useState("");
  const [results, setResults] = useState<{ href: string; title: string; meta: string }[]>([]);

  useEffect(() => {
    const query = q.trim();
    if (query.length < 2) {
      setResults([]);
      return;
    }
    const t = setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(query)}`)
        .then((r) => r.json())
        .then((d) => setResults(d.items ?? []))
        .catch(() => setResults([]));
    }, 200);
    return () => clearTimeout(t);
  }, [q]);

  return (
    <div className="relative hidden w-56 lg:block xl:w-64">
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Поиск по артикулу"
        className="w-full rounded-full border border-line bg-soft px-4 py-2 text-sm outline-none focus:border-ink"
      />
      {results.length > 0 && (
        <div className="absolute top-[calc(100%+6px)] z-50 w-80 rounded-2xl border border-line bg-white p-2 shadow-xl">
          {results.map((r) => (
            <Link
              key={r.href}
              href={r.href}
              onClick={() => setQ("")}
              className="block rounded-xl px-3 py-2 hover:bg-soft"
            >
              <p className="text-sm font-medium">{r.title}</p>
              <p className="text-xs text-muted">{r.meta}</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
