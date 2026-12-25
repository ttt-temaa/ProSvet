import Link from "next/link";
import type { Product } from "@/data/products";
import { getBrand } from "@/data/brands";
import { CatalogMedia } from "@/components/catalog/CatalogMedia";
import { BrandLogo } from "@/components/brand/BrandLogo";

export function ProductCard({ product }: { product: Product }) {
  const brand = getBrand(product.brandSlug);
  return (
    <article className="flex flex-col overflow-hidden rounded-3xl border border-line bg-white">
      <Link href={`/catalog/${product.category}/${product.slug}`} className="relative block aspect-[4/3] bg-soft">
        <CatalogMedia src={product.image} alt={product.name} />
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <p className="flex items-center gap-2 text-xs text-muted">
          {brand ? <BrandLogo src={brand.logo} name={brand.name} size="sm" /> : product.brand}
          <span>· {product.sku}</span>
        </p>
        <h3 className="mt-1 text-lg font-semibold tracking-[-0.03em]">
          <Link href={`/catalog/${product.category}/${product.slug}`}>{product.name}</Link>
        </h3>
        <ul className="mt-3 grid grid-cols-2 gap-2 text-xs text-muted">
          <li>{product.power ? `${product.power} Вт` : "мощность по запросу"}</li>
          <li>{product.flux ? `${product.flux.toLocaleString("ru-RU")} лм` : "поток по запросу"}</li>
          <li>{product.ip}</li>
          <li>{product.cct}</li>
        </ul>
        <div className="mt-auto flex gap-2 pt-5">
          <Link
            href={`/catalog/${product.category}/${product.slug}`}
            className="rounded-full border border-line px-4 py-2 text-sm font-semibold"
          >
            Подробнее
          </Link>
          <Link
            href={`/catalog/${product.category}/${product.slug}#kp`}
            className="rounded-full bg-accent px-4 py-2 text-sm font-semibold text-ink"
          >
            Получить КП
          </Link>
        </div>
      </div>
    </article>
  );
}
