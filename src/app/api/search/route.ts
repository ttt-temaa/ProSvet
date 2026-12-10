import { NextResponse } from "next/server";
import { categories, searchSuggestions } from "@/data/products";

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("q")?.trim() ?? "";
  if (q.length < 2) return NextResponse.json({ items: [], total: 0, q });
  const { items, total } = searchSuggestions(q, 12);
  const cats = categories
    .filter((c) => c.name.toLowerCase().includes(q.toLowerCase()) || c.short.toLowerCase().includes(q.toLowerCase()))
    .map((c) => ({ href: `/catalog/${c.slug}`, title: c.name, meta: "Категория" }));
  return NextResponse.json({
    q,
    total,
    catalogHref: `/catalog?q=${encodeURIComponent(q)}`,
    items: [
      ...cats,
      ...items.map((p) => ({
        href: `/catalog/${p.category}/${p.slug}`,
        title: p.name,
        meta: `${p.brand} · ${p.sku}`,
      })),
    ].slice(0, 14),
  });
}
