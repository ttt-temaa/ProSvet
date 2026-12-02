import { NextResponse } from "next/server";
import { categories, searchProducts } from "@/data/products";

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("q")?.trim() ?? "";
  if (q.length < 2) return NextResponse.json({ items: [] });
  const items = searchProducts(q)
    .slice(0, 8)
    .map((p) => ({
      href: `/catalog/${p.category}/${p.slug}`,
      title: p.name,
      meta: `${p.brand} · ${p.sku}`,
    }));
  const cats = categories
    .filter((c) => c.name.toLowerCase().includes(q.toLowerCase()))
    .map((c) => ({ href: `/catalog/${c.slug}`, title: c.name, meta: "Категория" }));
  return NextResponse.json({ items: [...cats, ...items].slice(0, 8) });
}
