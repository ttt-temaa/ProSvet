import { notFound } from "next/navigation";
import Link from "next/link";
import { getCategory, getProduct, getSeriesProducts, products } from "@/data/products";
import { solutions } from "@/data/solutions";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Button } from "@/components/ui/Button";
import { Container, H2, Section } from "@/components/ui/Container";
import { LeadForm } from "@/components/forms/LeadForm";
import { pageMeta, jsonLdProduct } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { ProductGallery } from "@/components/catalog/CatalogMedia";
import { getBrand } from "@/data/brands";
import { BrandLogo } from "@/components/brand/BrandLogo";

export const dynamicParams = true;
export const revalidate = 86400;

export function generateStaticParams() {
  return products.slice(0, 400).map((p) => ({ category: p.category, product: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ category: string; product: string }> }) {
  const { product } = await params;
  const item = getProduct(product);
  if (!item) return {};
  return pageMeta({
    title: `${item.name} ${item.sku} — характеристики и запрос КП`,
    description: item.description,
    path: `/catalog/${item.category}/${item.slug}`,
    image: item.image,
    keywords: [item.name, item.sku, item.brand, "светильник", "КП"],
  });
}

export default async function ProductPage({ params }: { params: Promise<{ category: string; product: string }> }) {
  const { category, product } = await params;
  const item = getProduct(product, category) ?? getProduct(product);
  const cat = getCategory(category);
  if (!item || !cat) notFound();
  const mods = getSeriesProducts(item.brandSlug, item.series).filter((p) => p.slug !== item.slug);
  const images = item.images?.length ? item.images : [item.image];
  const brand = getBrand(item.brandSlug);

  return (
    <Section className="pt-10">
      <JsonLd
        data={jsonLdProduct({
          name: item.name,
          sku: item.sku,
          description: item.description,
          brand: item.brand,
          image: item.image,
          path: `/catalog/${item.category}/${item.slug}`,
        })}
      />
      <Container>
        <Breadcrumbs
          items={[
            { href: "/catalog", label: "Каталог" },
            { href: `/catalog/${cat.slug}`, label: cat.name },
            { label: item.name },
          ]}
        />
        <div className="grid gap-8 lg:grid-cols-2">
          <ProductGallery images={images} alt={`${item.name}, артикул ${item.sku}`} />
          <div>
            <p className="flex flex-wrap items-center gap-2 text-sm text-muted">
              {brand ? <BrandLogo src={brand.logo} name={brand.name} size="md" /> : item.brand}
              <span>
                {item.series ? `серия ${item.series} · ` : ""}
                {item.sku}
              </span>
            </p>
            <h1 className="mt-2 text-4xl font-semibold tracking-[-0.04em]">{item.name}</h1>
            <p className="mt-4 text-muted">{item.description}</p>
            <ul className="mt-6 grid grid-cols-2 gap-3 text-sm">
              <li className="rounded-2xl bg-soft p-3">Мощность: {item.power ? `${item.power} Вт` : "по запросу"}</li>
              <li className="rounded-2xl bg-soft p-3">
                Поток: {item.flux ? `${item.flux.toLocaleString("ru-RU")} лм` : "по запросу"}
              </li>
              <li className="rounded-2xl bg-soft p-3">IP: {item.ip}</li>
              <li className="rounded-2xl bg-soft p-3">CCT: {item.cct}</li>
              <li className="rounded-2xl bg-soft p-3">CRI: {item.cri}</li>
              <li className="rounded-2xl bg-soft p-3">Напряжение: {item.voltage}</li>
            </ul>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button href="#kp">Запросить стоимость</Button>
              <Button href="#kp" variant="dark">
                Получить КП
              </Button>
            </div>
            {item.sourceUrl && (
              <p className="mt-4 text-xs text-muted">
                Данные производителя.{" "}
                <a href={item.sourceUrl} className="underline" rel="nofollow noopener" target="_blank">
                  Страница на сайте завода
                </a>
              </p>
            )}
          </div>
        </div>

        {mods.length > 0 && (
          <div className="mt-16">
            <H2>Модификации серии</H2>
            <div className="mt-6 overflow-x-auto rounded-3xl border border-line">
              <table className="w-full min-w-[640px] text-sm">
                <thead className="bg-soft text-left">
                  <tr>
                    <th className="px-4 py-3 font-medium">Модель</th>
                    <th className="px-4 py-3 font-medium">Артикул</th>
                    <th className="px-4 py-3 font-medium">Вт</th>
                    <th className="px-4 py-3 font-medium">лм</th>
                    <th className="px-4 py-3 font-medium">IP</th>
                    <th className="px-4 py-3 font-medium" />
                  </tr>
                </thead>
                <tbody>
                  {mods.slice(0, 40).map((m) => (
                    <tr key={m.slug} className="border-t border-line">
                      <td className="px-4 py-3">{m.name}</td>
                      <td className="px-4 py-3 text-muted">{m.sku}</td>
                      <td className="px-4 py-3">{m.power || "—"}</td>
                      <td className="px-4 py-3">{m.flux || "—"}</td>
                      <td className="px-4 py-3">{m.ip}</td>
                      <td className="px-4 py-3">
                        <Link href={`/catalog/${m.category}/${m.slug}`} className="font-semibold underline">
                          Открыть
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="mt-16">
          <H2>Технические характеристики</H2>
          <table className="mt-6 w-full text-sm">
            <tbody>
              {item.specs.map((s) => (
                <tr key={s.label} className="border-b border-line">
                  <th className="py-3 text-left font-medium text-muted">{s.label}</th>
                  <td className="py-3">{s.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {item.applications.length > 0 && (
          <div className="mt-16">
            <H2>Где применяется</H2>
            <div className="mt-6 flex flex-wrap gap-3">
              {item.applications.map((a) => {
                const sol = solutions.find((s) => s.cardTitle.includes(a.split(" ")[0]) || s.cardText.includes(a));
                return (
                  <Link key={a} href={sol ? `/solutions/${sol.slug}` : "/solutions"} className="rounded-full bg-soft px-4 py-2 text-sm">
                    {a}
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        <div className="mt-16 grid gap-6 lg:grid-cols-2">
          <div className="rounded-3xl bg-soft p-6">
            <h2 className="text-2xl font-semibold">Поставка и монтаж под ключ</h2>
            <p className="mt-3 text-muted">
              ООО «Про Свет» поставляет оборудование завода {item.brand} и выполняет установку. Паспорт, сертификат и
              монтажную схему приложим к коммерческому предложению.
            </p>
            <Button href="#kp" className="mt-4">
              Получить документацию
            </Button>
          </div>
          <div id="kp" className="rounded-3xl border border-line p-6">
            <h2 className="text-2xl font-semibold">Заявка на {item.sku}</h2>
            <p className="mt-2 text-sm text-muted">Стоимость, сроки поставки и монтаж под ваш объект.</p>
            <div className="mt-4">
              <LeadForm
                intent="kp"
                compact
                extra={{ sku: item.sku, product: item.name, brand: item.brand, series: item.series ?? "" }}
              />
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}
