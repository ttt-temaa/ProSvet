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
  const u = url.toLowerCase();
  if (!/\.(jpe?g|png|webp)(\?|$)/i.test(url) || url.includes("#") || url.includes("70_70")) return false;
  if (u.includes("prospect-logo") || u.includes("/local/templates/")) return false;
  if (u.includes("www.varton.ru/upload/iblock/")) return false;
  return true;
}

function sanitize(p: Product): Product {
  const images = (p.images ?? []).filter(isPhoto);
  const image = isPhoto(p.image) ? p.image : images[0] ?? "/images/catalog-placeholder.svg";
  const fluxSpec = p.specs.find((s) => /световой поток/i.test(s.label) && !/пульсац/i.test(s.label));
  const powerSpec = p.specs.find((s) => /мощность/i.test(s.label) && !/коэффициент/i.test(s.label));
  const flux = Number((fluxSpec?.value ?? "").replace(/\s/g, "").replace(",", ".")) || (p.flux > 50 ? p.flux : 0);
  const nameWatt = p.name.match(/(\d+(?:[.,]\d+)?)\s*Вт/i);
  const power =
    Number((powerSpec?.value ?? "").replace(",", ".")) ||
    (nameWatt ? Number(nameWatt[1].replace(",", ".")) : 0) ||
    (p.power >= 3 ? p.power : 0);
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

function decodeSlug(slug: string) {
  try {
    return decodeURIComponent(slug);
  } catch {
    return slug;
  }
}

export function getProduct(slug: string, category?: string) {
  const key = decodeSlug(slug);
  if (category) return products.find((p) => p.category === category && p.slug === key);
  return products.find((p) => p.slug === key);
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

function fold(s: string) {
  return s.toLowerCase().replace(/ё/g, "е");
}

function distance(a: string, b: string) {
  if (a === b) return 0;
  const m = a.length;
  const n = b.length;
  if (!m) return n;
  if (!n) return m;
  const row = Array.from({ length: n + 1 }, (_, i) => i);
  for (let i = 1; i <= m; i++) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= n; j++) {
      const cur = row[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + cost);
      prev = cur;
    }
  }
  return row[n];
}

const TYPE_HINTS: { keys: string[]; categories?: ProductCategory[] }[] = [
  { keys: ["светильн", "светилник", "свитильн", "лампа", "лампы", "освещен", "lighting", "luminaire"] },
  { keys: ["прожектор", "плазма", "flood"], categories: ["prozhektory"] },
  { keys: ["даунлайт", "downlight", "встраиваем"], categories: ["ofisnye", "torgovye"] },
  { keys: ["офис", "панел", "грилья"], categories: ["ofisnye"] },
  { keys: ["улиц", "дорож", "консоль", "жкх"], categories: ["ulichnye"] },
  { keys: ["парк", "торшер", "грунт"], categories: ["parkovye"] },
  { keys: ["торгов", "трек", "акцент", "магазин"], categories: ["torgovye"] },
  { keys: ["промышл", "склад", "цех"], categories: ["promyshlennye"] },
  { keys: ["школ", "образован", "доу"], categories: ["obrazovanie"] },
  { keys: ["медицин", "клиник", "чистых"], categories: ["meditsina"] },
];

function queryTokens(q: string) {
  return fold(q)
    .split(/[^a-z0-9а-я]+/i)
    .filter((t) => t.length >= 2);
}

function tokenMatches(hay: string, token: string) {
  if (hay.includes(token)) return true;
  if (token.length >= 5) {
    const stem = token.slice(0, Math.max(4, token.length - 2));
    if (hay.includes(stem)) return true;
  }
  if (token.length >= 6) {
    const words = hay.split(/[^a-z0-9а-я]+/i);
    const max = token.length > 8 ? 2 : 1;
    return words.some((w) => w.length >= 5 && Math.abs(w.length - token.length) <= 2 && distance(w, token) <= max);
  }
  return false;
}

function hintedCategories(tokens: string[]) {
  const cats = new Set<ProductCategory>();
  let allFixtures = false;
  for (const token of tokens) {
    for (const hint of TYPE_HINTS) {
      const hit = hint.keys.some(
        (k) => token.includes(k) || k.includes(token) || (token.length >= 6 && k.length >= 6 && distance(token, k) <= 2),
      );
      if (!hit) continue;
      if (!hint.categories) allFixtures = true;
      else hint.categories.forEach((c) => cats.add(c));
    }
  }
  return { cats, allFixtures };
}

function haystack(p: Product) {
  const cat = categories.find((c) => c.slug === p.category);
  return fold(
    [
      p.name,
      p.sku,
      p.brand,
      p.series ?? "",
      p.description,
      p.mounting,
      p.ip,
      p.cct,
      cat?.name ?? "",
      cat?.short ?? "",
      ...(p.applications ?? []),
      ...(p.specs ?? []).flatMap((s) => [s.label, s.value]),
    ].join(" "),
  );
}

export function searchProducts(q: string) {
  const tokens = queryTokens(q);
  if (!tokens.length) return [];
  const { cats, allFixtures } = hintedCategories(tokens);
  const scored = products
    .map((p) => {
      const hay = haystack(p);
      const name = fold(p.name);
      let score = 0;
      for (const token of tokens) {
        if (name.includes(token)) score += 8;
        else if (fold(p.series ?? "").includes(token)) score += 6;
        else if (fold(p.sku).includes(token)) score += 6;
        else if (fold(p.brand).includes(token)) score += 5;
        else if (tokenMatches(hay, token)) score += 3;
        else if (allFixtures || (cats.size && cats.has(p.category))) score += 1;
        else return null;
      }
      if (allFixtures || (cats.size && cats.has(p.category))) score += 2;
      return { p, score };
    })
    .filter((x): x is { p: Product; score: number } => Boolean(x))
    .sort((a, b) => b.score - a.score || a.p.brand.localeCompare(b.p.brand, "ru"));
  return scored.map((x) => x.p);
}

export function searchSuggestions(q: string, limit = 12) {
  const found = searchProducts(q);
  const mixed: Product[] = [];
  const buckets = new Map<string, Product[]>();
  for (const p of found) {
    const list = buckets.get(p.brandSlug) ?? [];
    list.push(p);
    buckets.set(p.brandSlug, list);
  }
  let i = 0;
  while (mixed.length < limit) {
    let added = false;
    for (const list of buckets.values()) {
      if (list[i]) {
        mixed.push(list[i]);
        added = true;
        if (mixed.length >= limit) break;
      }
    }
    if (!added) break;
    i += 1;
  }
  return { items: mixed, total: found.length };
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
