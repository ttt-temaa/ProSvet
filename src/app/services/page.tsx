import { servicesPage } from "@/data/services";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { CtaBand } from "@/components/ui/CtaBand";
import { Container, Section } from "@/components/ui/Container";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Поставка светотехники российского производства на любые типы объектов",
  description:
    "Доставим оборудование напрямую с завода на ваш объект в любой регион РФ. Гарантия от 5 лет. Сроки поставки от 10 до 20 рабочих дней. Документы для казначейства и технадзора.",
  path: "/services",
});

export default function ServicesPage() {
  return (
    <>
      <Section className="pt-10">
        <Container>
          <Breadcrumbs items={[{ label: "Услуги" }]} />
          <h1 className="max-w-4xl text-4xl font-semibold tracking-[-0.04em] md:text-5xl">{servicesPage.title}</h1>
          <p className="mt-5 max-w-3xl text-lg text-muted">{servicesPage.lead}</p>
          <div className="mt-12 grid gap-4 md:grid-cols-2">
            {servicesPage.items.map((s) => (
              <div key={s.n} className="rounded-3xl bg-soft p-6">
                <p className="text-xs text-muted">{s.n}</p>
                <h2 className="mt-2 text-xl font-semibold">{s.title}</h2>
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
