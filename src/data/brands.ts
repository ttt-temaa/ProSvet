export type Brand = {
  slug: string;
  name: string;
  short: string;
  site: string;
  sync: "api" | "public";
};

export const brands: Brand[] = [
  { slug: "efir", name: "EFIR", short: "EFIR", site: "https://efirled.ru/", sync: "public" },
  { slug: "prospekt", name: "Проспект", short: "Проспект", site: "https://prospektlt.ru/catalog/", sync: "public" },
  { slug: "varton", name: "Varton", short: "Varton", site: "https://www.varton.ru/products/", sync: "public" },
  { slug: "promled", name: "PromLED", short: "PromLED", site: "https://promled.com/", sync: "api" },
];

export function getBrand(slug: string) {
  return brands.find((b) => b.slug === slug);
}
