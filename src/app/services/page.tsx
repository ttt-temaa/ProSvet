import Link from "next/link";
import { services, servicesPage } from "@/data/services";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { CtaBand } from "@/components/ui/CtaBand";
import { Container, H2, Section } from "@/components/ui/Container";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Услуги: проектирование, подбор, поставка и монтаж освещения",
  description:
    "Проектирование, подбор оборудования, поставка, монтаж, модернизация и консультация. Поставка светотехники российского производства на любые типы объектов.",
  path: "/services",
});

const listedSlugs = [
  "proektirovanie",
  "podbor",
  "postavka",
  "montazh",
  "modernizatsiya",
  "konsultaciya",
] as const;

const listedServices = listedSlugs
  .map((slug) => services.find((s) => s.slug === slug))
  .filter((s): s is NonNullable<typeof s> => Boolean(s));

export default function ServicesPage() {
  return (
    <>
      <Section className="pt-10">
        <Container>
          <Breadcrumbs items={[{ label: "Услуги" }]} />
          <h1 className="text-4xl font-semibold tracking-[-0.04em] md:text-5xl">Услуги в области освещения</h1>
          <p className="mt-5 max-w-2xl text-lg text-muted">
            Закрываем цикл работ: от расчёта и подбора до поставки и монтажа. Каждый раздел — отдельная страница с составом работ.
          </p>
          <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {listedServices.map((s, i) => (
              <Link
                key={s.slug}
                href={`/services/${s.slug}`}
                className="group rounded-3xl border border-line bg-white p-6 transition hover:border-ink"
              >
                <p className="text-xs text-muted">0{i + 1}</p>
                <h2 className="mt-2 text-xl font-semibold tracking-[-0.03em]">{s.short}</h2>
                <p className="mt-2 text-sm text-muted">{s.hero}</p>
                <span className="mt-4 inline-block text-sm font-semibold">Подробнее →</span>
              </Link>
            ))}
          </div>
        </Container>
      </Section>

      <Section className="bg-soft">
        <Container>
          <H2>{servicesPage.title}</H2>
          <p className="mt-5 max-w-3xl text-lg text-muted">{servicesPage.lead}</p>
          <div className="mt-12 grid gap-4 md:grid-cols-2">
            {servicesPage.items.map((s) => (
              <div key={s.n} className="rounded-3xl bg-white p-6">
                <p className="text-xs text-muted">{s.n}</p>
                <h3 className="mt-2 text-xl font-semibold">{s.title}</h3>
                <p className="mt-2 text-sm text-muted">{s.text}</p>
              </div>
            ))}
          </div>
        </Container>
      </Section>
      <CtaBand title="Обсудим поставку на ваш объект" />
    </>
  );
}
