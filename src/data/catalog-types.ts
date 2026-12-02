export type ProductCategory =
  | "promyshlennye"
  | "ofisnye"
  | "obrazovanie"
  | "meditsina"
  | "ulichnye"
  | "parkovye"
  | "prozhektory"
  | "torgovye";

export type Product = {
  slug: string;
  name: string;
  sku: string;
  brand: string;
  brandSlug: string;
  category: ProductCategory;
  series?: string;
  applications: string[];
  power: number;
  flux: number;
  ip: string;
  cct: string;
  cri: string;
  mounting: string;
  size: string;
  voltage: string;
  lifetime: string;
  image: string;
  images?: string[];
  description: string;
  specs: { label: string; value: string }[];
  sourceUrl?: string;
  options?: string;
};

export type CatalogFile = {
  syncedAt: string;
  products: Product[];
};
