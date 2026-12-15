import { PaybackCalculator } from "@/components/calc/PaybackCalculator";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Button } from "@/components/ui/Button";
import { Container, Section } from "@/components/ui/Container";
import { CtaBand } from "@/components/ui/CtaBand";
import { JsonLd } from "@/components/seo/JsonLd";
import { ServiceCaseCard } from "@/components/services/ServiceCaseCard";
import { jsonLdService, pageMeta } from "@/lib/seo";

const blocks = [
  {
    title: "Проблема",
    items: [
      "Недостаточная освещённость",
      "Ошибки при выполнении точных операций и контроле качества продукции",
      "Регулярная замена вышедших из строя светильников",
      "Сложность обслуживания светильников на высоте",
      "Высокие расходы на электроэнергию и обслуживание",
    ],
  },
  {
    title: "Решение",
    items: [
      "Анализируем существующую систему освещения",
      "Разрабатываем план освещения на основе светотехнического расчёта",
      "Предоставляем техническое решение и коммерческое предложение с расчётом срока окупаемости",
      "Выполняем монтаж или бесплатно консультируем специалистов заказчика на всех этапах работ",
    ],
  },
  {
    title: "Результат",
    items: [
      "Освещённость согласно нормам",
      "Повышение уровня безопасности труда",
      "Снижение риска производственного брака",
      "Снижение эксплуатационных расходов",
      <>
        Средний срок окупаемости — <span className="font-semibold text-ink">2 года</span>
      </>,
      <>
        Гарантия на светильники — <span className="font-semibold text-ink">5 лет</span>
      </>,
    ],
  },
  {
    title: "Сроки",
    items: [
      "Подготавливаем техническое решение с расчётом окупаемости за 1–2 рабочих дня",
      "Согласовываем сроки и график выполнения работ с учётом объёма, сложности и режима работы объекта",
    ],
  },
];

export const metadata = pageMeta({
  title: "Модернизация освещения",
  description:
    "Модернизация освещения: нормативная освещённость, расчёт окупаемости, замена на LED с учётом существующих кабельных линий. Консультация и выезд — бесплатно.",
  path: "/services/modernizatsiya",
  keywords: ["модернизация освещения", "замена на LED", "окупаемость освещения", "Про Свет"],
});

export default function ModernizatsiyaPage() {
  return (
    <>
      <JsonLd
        data={jsonLdService({
          name: "Модернизация освещения",
          description:
            "Обеспечиваем нормативную освещённость помещений и территорий, повышаем надёжность освещения и снижаем затраты на электроэнергию и обслуживание.",
          path: "/services/modernizatsiya",
        })}
      />

      <Section className="pt-10">
        <Container>
          <Breadcrumbs items={[{ href: "/services", label: "Услуги" }, { label: "Модернизация" }]} />
          <h1 className="max-w-4xl text-4xl font-semibold tracking-[-0.04em] md:text-5xl">
            Модернизация освещения
          </h1>
          <p className="mt-5 max-w-3xl text-lg text-muted">
            Обеспечиваем нормативную освещённость помещений и территорий, повышаем надёжность освещения и снижаем
            затраты на электроэнергию и обслуживание.
          </p>
          <p className="mt-4 max-w-3xl text-lg text-muted">
            Учитываем существующие кабельные линии и рассчитываем срок окупаемости. Консультация, выезд на объект и
            разработка технического решения — <span className="font-semibold text-ink">бесплатно</span>.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button href="#form">Обсудить задачу</Button>
            <Button href="#calc" variant="line">
              Рассчитать окупаемость
            </Button>
          </div>

          <div className="mt-16 grid gap-4 md:mt-20">
            {blocks.map((block) => (
              <div key={block.title} className="rounded-[1.75rem] bg-soft p-6 md:p-8">
                <h2 className="text-2xl font-semibold tracking-[-0.03em]">{block.title}</h2>
                <ul className="mt-5 grid gap-2.5 text-[15px] leading-relaxed text-muted">
                  {block.items.map((item, i) => (
                    <li key={i} className="flex gap-2">
                      <span aria-hidden className="mt-[0.55rem] h-1.5 w-1.5 shrink-0 rounded-full bg-ink" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <h2 className="mt-16 text-3xl font-semibold tracking-[-0.03em] md:mt-20 md:text-4xl">Выполненные работы</h2>
          <div className="mt-8 grid gap-4">
            <ServiceCaseCard
              href="/projects/masterproff"
              image="/images/projects/masterproff/01.jpg"
              alt="Производственный цех МастерПроф после модернизации освещения"
              kicker="Производство"
              title="МастерПроф"
              text={
                <>
                  Модернизировали освещение производственного цеха. Повысили освещённость с{" "}
                  <span className="font-semibold text-ink">250 до 500 лк</span>, сократив количество светильников{" "}
                  <span className="font-semibold text-ink">в 3 раза</span>.
                </>
              }
            />
            <ServiceCaseCard
              href="/projects/torkhany"
              image="/images/projects/torkhany/01.jpg"
              alt="Хоккейная площадка в селе Торханы с прожекторным освещением"
              kicker="Спортивный объект"
              title="Каток, с. Торханы"
              text={
                <>
                  Заменили устаревшие прожекторы на светодиодные. Обеспечили равномерную освещённость ледовой площадки{" "}
                  <span className="font-semibold text-ink">более 100 лк</span>, снизив энергопотребление.
                </>
              }
            />
            <ServiceCaseCard
              href="/projects/kuzovnoy-lada-novocheboksarsk"
              image="/images/projects/kuzovnoy-lada-novocheboksarsk/01.jpg"
              alt="Линейные светильники на участке ремонта Лада-Чебоксары"
              kicker="Автосервис"
              title="Лада-Чебоксары"
              text={
                <>
                  Модернизировали освещение участков ремонта. Повысили освещённость с{" "}
                  <span className="font-semibold text-ink">300 до 500 лк</span> и снизили энергопотребление{" "}
                  <span className="font-semibold text-ink">в 2 раза</span>.
                </>
              }
            />
          </div>
          <Button href="/projects" variant="line" className="mt-8">
            Все проекты
          </Button>

          <div id="calc" className="mt-16 scroll-mt-24 md:mt-20">
            <h2 className="text-3xl font-semibold tracking-[-0.03em] md:text-4xl">Калькулятор окупаемости</h2>
            <p className="mt-3 max-w-2xl text-muted">
              Оцените экономию электроэнергии и срок окупаемости модернизации освещения.
            </p>
            <div className="mt-8">
              <PaybackCalculator variant="modern" />
            </div>
          </div>
        </Container>
      </Section>

      <CtaBand
        id="form"
        title="Обсудим модернизацию освещения"
        text="Оставьте номер телефона — бесплатно проконсультируем и подготовим предварительный расчёт."
        intent="calc"
        submitLabel="Отправить заявку"
      />
    </>
  );
}
