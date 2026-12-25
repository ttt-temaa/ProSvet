import { categories, catalogSyncedAt, getProductsByBrand, paginate, products, searchProducts } from "@/data/products";
import { brands, getBrand } from "@/data/brands";
import { ProductCard } from "@/components/cards/ProductCard";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Button } from "@/components/ui/Button";
import { Container, Section } from "@/components/ui/Container";
import { pageMeta } from "@/lib/seo";
import { CatalogFilters } from "@/components/catalog/CatalogFilters";
import { Pagination } from "@/components/catalog/Pagination";
import { BrandGrid } from "@/components/brand/BrandGrid";
import { BrandLogo } from "@/components/brand/BrandLogo";

export const revalidate = 86400;

export const metadata = pageMeta({
  title: "Каталог LED-светильников — подбор под объект и запрос КП",
  description:
    `Каталоги ${brands.map((b) => b.name).join(", ")}. Подбор под ТЗ и бюджет, поставка и монтаж под ключ. Чебоксары, поставка по РФ.`,
  path: "/catalog",
});

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ brand?: string; page?: string; q?: string }>;
}) {
  const { brand, page, q } = await searchParams;
  const activeBrand = brand ? getBrand(brand) : undefined;
  const query = q?.trim() ?? "";
  let list = query ? searchProducts(query) : products;
  if (activeBrand) list = list.filter((p) => p.brandSlug === activeBrand.slug);
  const paged = paginate(list, Number(page) || 1);
  const qs = (n: number) => {
    const sp = new URLSearchParams();
    if (brand) sp.set("brand", brand);
    if (q) sp.set("q", q);
    if (n > 1) sp.set("page", String(n));
    const t = sp.toString();
    return t ? `/catalog?${t}` : "/catalog";
  };

  return (
    <Section className="pt-10">
      <Container>
        <Breadcrumbs items={[{ label: "Каталог" }]} />
        <h1 className="text-4xl font-semibold tracking-[-0.04em] md:text-5xl">Каталог светотехнического оборудования</h1>
        <p className="mt-4 max-w-2xl text-muted">
          Линейки заводов-партнёров в фирменной подаче Про Свет: характеристики, модификации и заявка на каждый артикул.
          Подберём под объект и смонтируем под ключ.
        </p>
        {catalogSyncedAt && (
          <p className="mt-3 text-xs text-muted">
            Позиций в каталоге: {products.length}. Обновление с сайтов заводов: {catalogSyncedAt.replace("T", " ").replace("Z", " UTC")}.
          </p>
        )}
        {query ? (
          <p className="mt-4 text-sm">
            По запросу «{query}»: <span className="font-semibold">{list.length}</span> позиций со всех заводов{" "}
            <a href="/catalog" className="underline">
              сбросить
            </a>
          </p>
        ) : null}
        <div className="mt-8">
          <BrandGrid active={activeBrand?.slug} />
        </div>
        {activeBrand && (
          <p className="mt-4 flex flex-wrap items-center gap-3 text-sm">
            <BrandLogo src={activeBrand.logo} name={activeBrand.name} size="md" />
            <span>
              Производитель: <span className="font-semibold">{activeBrand.name}</span>{" "}
              <a href={query ? `/catalog?q=${encodeURIComponent(query)}` : "/catalog"} className="underline">
                сбросить
              </a>
            </span>
          </p>
        )}
        <div className="mt-8 grid gap-8 lg:grid-cols-[260px_1fr]">
          <CatalogFilters brand={brand} q={query || undefined} />
          <div>
            <form action="/catalog" className="mb-6">
              {brand ? <input type="hidden" name="brand" value={brand} /> : null}
              <input
                name="q"
                defaultValue={query}
                placeholder="Поиск товара: светильник, прожектор, офис, артикул…"
                className="w-full rounded-full border border-line bg-white px-5 py-3 text-sm outline-none focus:border-ink"
              />
            </form>
            <div className="mb-6 flex flex-wrap gap-2">
              {categories.map((c) => (
                <a key={c.slug} href={`/catalog/${c.slug}`} className="rounded-full bg-soft px-4 py-2 text-sm">
                  {c.short}
                </a>
              ))}
            </div>
            {paged.items.length > 0 ? (
              <>
                <p className="mb-4 text-sm text-muted">
                  Показано {paged.items.length} из {paged.total}
                </p>
                <div className="grid gap-5 md:grid-cols-2">
                  {paged.items.map((p) => (
                    <ProductCard key={p.slug} product={p} />
                  ))}
                </div>
                <Pagination page={paged.page} pages={paged.pages} hrefFor={qs} />
              </>
            ) : (
              <div className="rounded-3xl bg-soft p-8">
                <p className="font-semibold">Позиции загружаются или отсутствуют в этой выборке</p>
                <p className="mt-2 text-sm text-muted">
                  Оставьте задачу — подберём оборудование из линеек {brands.map((b) => b.name).join(", ")}.
                </p>
                <Button href="/quiz" className="mt-4">
                  Получить подбор
                </Button>
              </div>
            )}
            <div className="mt-10 rounded-3xl bg-accent p-6">
              <p className="text-xl font-semibold">Не нашли нужную модель?</p>
              <p className="mt-2 text-sm">Специалист подберёт аналог по ТЗ и бюджету.</p>
              <Button href="/quiz" variant="dark" className="mt-4">
                Получить подбор
              </Button>
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}
