import { Hero } from "@/components/home/Hero";
import { HomeProjects } from "@/components/home/HomeProjects";
import { HomeReviews } from "@/components/home/HomeReviews";
import { PaybackCalculator } from "@/components/calc/PaybackCalculator";
import { HomeFaq } from "@/components/seo/HomeFaq";
import { ServiceListing } from "@/components/services/ServiceListing";
import { CtaBand } from "@/components/ui/CtaBand";
import { Button } from "@/components/ui/Button";
import { Container, H2, Section } from "@/components/ui/Container";
import { site } from "@/data/site";
import { BrandGrid } from "@/components/brand/BrandGrid";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Светотехнические решения любой сложности: от цеха до госучреждения",
  description:
    "Свет с гарантией 5 лет, который экономит до 70% бюджета и проходит проверки надзорных органов. Подберём под ТЗ оборудование от 10+ российских заводов. Поставки по России и СНГ.",
  path: "/",
  keywords: [
    "проектирование освещения",
    "светотехнический расчёт",
    "поставка светильников",
    "монтаж освещения Чебоксары",
    "LED освещение производства",
    "освещение школ и больниц",
  ],
});

const why = [
  { t: "Мультибрендовый подбор", d: "Оборудование под задачу объекта, а не под один завод." },
  { t: "Большой опыт реализации", d: "150+ объектов: производство, образование, медицина, улица." },
  { t: "Индивидуальные решения", d: "Учитываем нормы, бюджет и конкретные задачи с учетом нюансов монтажа" },
  { t: "Проектирование и расчёт", d: "от ТЗ до планов освещения с учетом требований СП 52.13330, СП 439.1325800 и ПУЭ" },
  { t: "Поставка на объект", d: "Комплектуем партию и везём заказчику. 15–30 рабочих дней." },
  { t: "Монтаж", d: "Работы с учётом смены предприятия. Гарантия от 5 лет." },
];

export default function HomePage() {
  return (
    <>
      <Hero />

      <Section className="bg-soft py-16 md:py-24">
        <Container>
          <p className="max-w-3xl text-lg text-muted md:text-xl">
            Более 6 лет помогаем коммерческим предприятиям и государственным учреждениям решать задачи освещения любой сложности и масштаба
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              [site.stats.years, site.stats.yearsLabel],
              [site.stats.objects, site.stats.objectsLabel],
              [site.stats.directions, site.stats.directionsLabel],
              [site.stats.geo, site.stats.geoLabel],
            ].map(([n, l]) => (
              <div key={l} className="rounded-3xl bg-white p-6">
                <p className="text-4xl font-semibold tracking-[-0.04em]">{n}</p>
                <p className="mt-2 text-sm text-muted">{l}</p>
              </div>
            ))}
          </div>
        </Container>
      </Section>

      <Section>
        <Container>
          <H2>Закрываем весь цикл работ с освещением</H2>
          <div className="mt-8">
            <ServiceListing />
          </div>
        </Container>
      </Section>

      <Section>
        <Container>
          <p className="text-xs uppercase tracking-[0.16em] text-muted">Ключевое отличие</p>
          <H2 className="mt-3">Не привязаны к одному производителю</H2>
          <p className="mt-5 max-w-2xl text-muted">
            Мы подбираем оборудование исходя из требований объекта, технических характеристик и бюджета, а не из необходимости продать продукцию одного бренда.
          </p>
          <Button href="/catalog" className="mt-8">
            Подобрать оборудование
          </Button>
          <p className="mt-10 text-sm text-muted">Заводы-партнёры, чьи каталоги поставляем и монтируем</p>
          <div className="mt-4">
            <BrandGrid />
          </div>
        </Container>
      </Section>

      <HomeProjects dark />

      <Section className="bg-soft">
        <Container className="rounded-[2rem] bg-accent p-8 md:p-12">
          <H2>Подберём светильники под ваш объект</H2>
          <p className="mt-3 max-w-2xl text-ink/70">
            Если вы не знаете точную модель — это не проблема. Расскажите о задаче, и специалист подберёт оборудование.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button href="/catalog" variant="dark">
              Перейти в каталог
            </Button>
            <Button href="/quiz" variant="line">
              Получить подбор
            </Button>
          </div>
        </Container>
      </Section>

      <Section>
        <Container>
          <H2>Сколько можно сэкономить после перехода на LED?</H2>
          <p className="mt-3 text-muted">Предварительный расчёт. Формулу подтверждаем с техническим специалистом на объекте.</p>
          <div className="mt-8">
            <PaybackCalculator compact />
          </div>
        </Container>
      </Section>

      <Section className="bg-ink text-white">
        <Container>
          <H2 className="text-white">Не знаете, какое освещение выбрать?</H2>
          <p className="mt-3 max-w-2xl text-white/70">
            Выберите 5 подходящих вам ответов на вопросы – мы поможем вам определить лучшее решение
          </p>
          <Button href="/quiz" className="mt-6">
            Подобрать освещение
          </Button>
        </Container>
      </Section>

      <Section>
        <Container>
          <H2>Почему Про Свет</H2>
          <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {why.map((w) => (
              <div key={w.t} className="rounded-3xl border border-line p-6">
                <h3 className="text-lg font-semibold">{w.t}</h3>
                <p className="mt-2 text-sm text-muted">{w.d}</p>
              </div>
            ))}
          </div>
        </Container>
      </Section>

      <HomeReviews />

      <HomeFaq />

      <CtaBand />
    </>
  );
}
