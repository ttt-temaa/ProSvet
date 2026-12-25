export type Brand = {
  slug: string;
  name: string;
  short: string;
  site: string;
  sync: "api" | "public";
  logo: string;
};

export const brands: Brand[] = [
  { slug: "prospekt", name: "ТМ Проспект", short: "Проспект", site: "https://prospektlt.ru/catalog/", sync: "public", logo: "/images/brands/tm-prospekt.png" },
  { slug: "varton", name: "Varton", short: "Varton", site: "https://www.varton.ru/products/", sync: "public", logo: "/images/brands/varton.svg" },
  { slug: "promled", name: "PromLED", short: "PromLED", site: "https://promled.com/", sync: "api", logo: "/images/brands/promled.svg" },
  { slug: "faros", name: "FAROS", short: "FAROS", site: "https://faros.ru/product/", sync: "public", logo: "/images/brands/faros.svg" },
  { slug: "rsk", name: "РСК Групп", short: "РСК", site: "https://xn--c1anqabcet.xn--p1ai/katalog/", sync: "public", logo: "/images/brands/rsk.svg" },
  { slug: "niteos", name: "Нитеос", short: "Нитеос", site: "https://niteos.ru/product/", sync: "public", logo: "/images/brands/niteos.png" },
];

export function getBrand(slug: string) {
  return brands.find((b) => b.slug === slug);
}
