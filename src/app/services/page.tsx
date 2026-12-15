import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { CtaBand } from "@/components/ui/CtaBand";
import { Container, Section } from "@/components/ui/Container";
import { ServiceListing } from "@/components/services/ServiceListing";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Услуги: проектирование, подбор, поставка и монтаж освещения",
  description:
    "Бесплатный аудит освещения, проектирование, подбор, поставка, монтаж, модернизация и комплексная инженерная поддержка. Чебоксары, объекты по всей России.",
  path: "/services",
});

export default function ServicesPage() {
  return (
    <>
      <Section className="pt-10">
        <Container>
          <Breadcrumbs items={[{ label: "Услуги" }]} />
          <h1 className="text-4xl font-semibold tracking-[-0.04em] md:text-5xl">Услуги в области освещения</h1>
          <p className="mt-5 max-w-3xl text-lg text-muted">
            Решаем задачи освещения объектов любой сложности — как новых, так и действующих.
          </p>
          <p className="mt-3 max-w-3xl text-lg text-muted">
            Мы не просто продаём светильники — мы даём готовое решение и обеспечиваем комплексную инженерную поддержку
            на всех этапах.
          </p>
          <div className="mt-10">
            <ServiceListing />
          </div>
        </Container>
      </Section>
      <CtaBand
        title="Обсудим вашу задачу"
        text="Оставьте номер телефона — бесплатно проконсультируем и предложим решение для вашего объекта."
      />
    </>
  );
}
