import { clients } from "@/data/clients";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Button } from "@/components/ui/Button";
import { Container, H2, Section } from "@/components/ui/Container";
import { CtaBand } from "@/components/ui/CtaBand";
import { pageMeta } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const metadata = pageMeta({
  title: "О компании — подбор и поставка светильников под объект",
  description:
    "«Про Свет» — компания специалистов из Чебоксар. Более шести лет проектируем освещение и поставляем светильники. Более 150 реализованных проектов.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <>
      <Section className="pt-10">
        <Container>
          <Breadcrumbs items={[{ label: "О компании" }]} />
          <h1 className="max-w-4xl text-4xl font-semibold tracking-[-0.04em] md:text-5xl">
            Подбираем и поставляем светильники под задачи вашего объекта
          </h1>
          <div className="mt-6 max-w-3xl space-y-4 text-lg text-muted">
            <p>
              «Про Свет» — компания специалистов из г. Чебоксары. Более шести лет мы проектируем освещение и поставляем
              светильники для предприятий, офисов, школ, медицинских учреждений, улиц и общественных пространств. За это
              время мы реализовали более 150 проектов.
            </p>
            <p>
              Если у вас уже есть спецификация, рассчитаем стоимость поставки и уточним сроки. Если отдельные позиции
              выходят за рамки бюджета, предложим аналоги и покажем, чем они отличаются по характеристикам и цене. Вы
              сможете согласовать замену с проектировщиком или заказчиком до закупки.
            </p>
            <p>
              Если объект ещё на стадии проекта, пришлите план помещения или территории. Мы выполним светотехнический
              расчёт, подберём светильники и покажем, сколько их потребуется и где их разместить.
            </p>
          </div>
          <Button href="#zayavka" className="mt-8 mb-24 md:mb-0">
            Обсудить мой объект
          </Button>

          <H2 className="mt-16">Наши клиенты</H2>
          <p className="mt-3 text-muted">Компании, для которых проектировали, поставляли и монтировали освещение.</p>
          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {clients.map((c) => (
              <a
                key={c.href}
                href={c.href}
                target="_blank"
                rel="noopener noreferrer"
                title={c.name}
                className={cn(
                  "flex h-28 items-center justify-center rounded-3xl border border-line px-4 py-3 transition hover:border-ink",
                  "onDark" in c && c.onDark ? "bg-ink" : "bg-white",
                )}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={c.logo} alt={c.name} className="max-h-16 max-w-full object-contain" />
              </a>
            ))}
          </div>
        </Container>
      </Section>
      <CtaBand
        id="zayavka"
        title="Узнайте стоимость освещения для вашего объекта"
        text="Пришлите спецификацию — подготовим предложение с ценами и сроками поставки. Если перечня оборудования пока нет, опишите объект и задачу. Подскажем, с чего начать."
        submitLabel="Запросить предложение"
      />
    </>
  );
}
