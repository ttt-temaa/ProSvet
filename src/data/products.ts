import catalog from "./catalog/products.json";
import type { Product, ProductCategory } from "./catalog-types";

export type { Product, ProductCategory };

export const categories: { slug: ProductCategory; name: string; short: string; description: string }[] = [
  { slug: "promyshlennye", name: "Промышленные", short: "Промышленные", description: "Цехи, склады, логистика, высокие пролёты." },
  { slug: "ofisnye", name: "Офисные", short: "Офисные", description: "Офисы, административные здания, коридоры." },
  { slug: "obrazovanie", name: "Образование", short: "Образование", description: "Школы, вузы, детские учреждения." },
  { slug: "meditsina", name: "Медицина", short: "Медицина", description: "Клиники и помещения с повышенными требованиями." },
  { slug: "ulichnye", name: "Уличные", short: "Уличные", description: "Дворы, дороги, территории предприятий." },
  { slug: "parkovye", name: "Парковые", short: "Парковые", description: "Парки, скверы, пешеходные зоны." },
  { slug: "prozhektory", name: "Прожекторы", short: "Прожекторы", description: "Площадки, фасады, спортивные объекты." },
  { slug: "torgovye", name: "Торговые", short: "Торговые", description: "Магазины, ТЦ, витрины." },
];

function isPhoto(url: string) {
  return /\.(jpe?g|png|webp)(\?|$)/i.test(url) && !url.includes("#") && !url.includes("70_70");
}

function sanitize(p: Product): Product {
  const images = (p.images ?? []).filter(isPhoto);
  const image = isPhoto(p.image) ? p.image : images[0] ?? "/images/catalog-placeholder.svg";
  const flux =
    p.flux ||
    Number((p.specs.find((s) => /световой поток|лм/i.test(s.label))?.value ?? "").replace(/\s/g, "").replace(",", ".")) ||
    0;
  const power =
    p.power || Number((p.specs.find((s) => /мощност/i.test(s.label))?.value ?? "").replace(",", ".")) || 0;
  const ipSpec = p.specs.find((s) => /^ip$/i.test(s.label) || /степень защиты/i.test(s.label));
  const ip = p.ip !== "—" ? p.ip : ipSpec ? `IP${ipSpec.value.replace(/\D/g, "").slice(0, 2)}` : p.ip;
  return { ...p, image, images: images.length ? images : [image], flux, power, ip };
}

export const products: Product[] = ((catalog.products ?? []) as Product[])
  .filter((p) => p.brandSlug !== "efir")
  .map(sanitize);

export const catalogSyncedAt = catalog.syncedAt as string;

export function getCategory(slug: string) {
  return categories.find((c) => c.slug === slug);
}

export function getProduct(slug: string, category?: string) {
  if (category) return products.find((p) => p.category === category && p.slug === slug);
  return products.find((p) => p.slug === slug);
}

export function getProductsByCategory(category: ProductCategory) {
  return products.filter((p) => p.category === category);
}

export function getProductsByBrand(brandSlug: string) {
  return products.filter((p) => p.brandSlug === brandSlug);
}

export function getSeriesProducts(brandSlug: string, series?: string) {
  if (!series) return [];
  return products.filter((p) => p.brandSlug === brandSlug && p.series === series);
}

export function searchProducts(q: string) {
  const s = q.toLowerCase();
  return products.filter(
    (p) =>
      p.name.toLowerCase().includes(s) ||
      p.sku.toLowerCase().includes(s) ||
      p.brand.toLowerCase().includes(s) ||
      (p.series ?? "").toLowerCase().includes(s),
  );
}

export const PAGE_SIZE = 24;

export function paginate<T>(items: T[], page: number, size = PAGE_SIZE) {
  const p = Math.max(1, page);
  const start = (p - 1) * size;
  return {
    items: items.slice(start, start + size),
    page: p,
    pages: Math.max(1, Math.ceil(items.length / size)),
    total: items.length,
  };
}
