export type Brand = {
  slug: string;
  name: string;
  short: string;
  site: string;
  sync: "api" | "public";
};

export const brands: Brand[] = [
  { slug: "prospekt", name: "Проспект", short: "Проспект", site: "https://prospektlt.ru/catalog/", sync: "public" },
  { slug: "varton", name: "Varton", short: "Varton", site: "https://www.varton.ru/products/", sync: "public" },
  { slug: "promled", name: "PromLED", short: "PromLED", site: "https://promled.com/", sync: "api" },
  { slug: "faros", name: "FAROS", short: "FAROS", site: "https://faros.ru/product/", sync: "public" },
  { slug: "rsk", name: "РСК Групп", short: "РСК", site: "https://xn--c1anqabcet.xn--p1ai/katalog/", sync: "public" },
  { slug: "niteos", name: "Нитеос", short: "Нитеос", site: "https://niteos.ru/product/", sync: "public" },
];

export function getBrand(slug: string) {
  return brands.find((b) => b.slug === slug);
}
