import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Button } from "@/components/ui/Button";
import { Container, Section } from "@/components/ui/Container";
import { CtaBand } from "@/components/ui/CtaBand";
import { JsonLd } from "@/components/seo/JsonLd";
import { ServiceCaseCard } from "@/components/services/ServiceCaseCard";
import { jsonLdFaq, jsonLdService, pageMeta } from "@/lib/seo";

const process = [
  {
    title: "Подготовка",
    items: [
      "Изучаем объект и имеющийся проект, уточняем пожелания заказчика",
      "При необходимости корректируем проект или разрабатываем техническое решение с соблюдением требований ПУЭ, СНиП и отраслевых норм",
      "Определяем объём работ и готовим коммерческое предложение",
      "Консультация и выезд на объект — бесплатно",
    ],
  },
  {
    title: "Реализация",
    items: [
      "Согласовываем график работ и заключаем договор",
      "Выполняем монтаж по согласованному проекту с комплектацией объекта согласно графику производства работ",
      "Проверяем качество и безопасность работ, при необходимости привлекаем электротехническую лабораторию",
      "Сдаём объект с исполнительной документацией и сопровождаем приёмку надзорными органами",
    ],
  },
  {
    title: "Результат",
    items: [
      "Надёжная и безопасная система освещения",
      "Соблюдение согласованного бюджета",
      "Решение технических и организационных вопросов силами наших специалистов",
      "Единая ответственность за поставленное оборудование и выполненные работы",
    ],
  },
  {
    title: "Сроки и гарантии",
    items: [
      "Выполняем монтажные работы в согласованные сроки",
      "Учитываем режим работы действующих объектов",
      "Учитываем общий график строительства (на строящихся объектах)",
      "Гарантия на монтажные работы — 1 год",
    ],
  },
];

const faq = [
  {
    q: "Вы выполняете только монтаж освещения или другие электромонтажные работы тоже?",
    a: "Выполняем полный комплекс электромонтажных работ от трансформаторной подстанции до конечных потребителей. Прокладываем кабельные линии, монтируем щитовое оборудование, кабельные лотки, розетки, выключатели и светильники. Работы внутри трансформаторной подстанции не выполняем.",
  },
  {
    q: "Можно ли заказать монтаж, если у нас нет проекта?",
    a: "Да. Изучим объект, определим объём работ и разработаем техническое решение.",
  },
  {
    q: "Можно ли заказать только монтаж без покупки оборудования?",
    a: "Мы выполняем монтаж в комплексе с поставкой оборудования. Это позволяет нам отвечать за конечный результат.",
  },
  {
    q: "Можно ли выполнить монтаж силами наших специалистов?",
    a: "Да. При поставке оборудования бесплатно консультируем ваших специалистов на всех этапах монтажных работ.",
  },
  {
    q: "Можно ли выполнить монтаж без остановки производства?",
    a: "Согласовываем график работ с учётом режима работы предприятия и возможности поэтапного монтажа.",
  },
  {
    q: "Что делать, если в процессе монтажа потребуются дополнительные работы?",
    a: "Согласовываем с заказчиком необходимость, объём и стоимость дополнительных работ до их выполнения.",
  },
  {
    q: "Работаете ли вы с небольшими объектами?",
    a: "Да. Рассматриваем задачи независимо от масштаба объекта.",
  },
];

export const metadata = pageMeta({
  title: "Монтаж систем освещения",
  description:
    "Монтаж освещения под ключ — от проекта до сдачи объекта. Поставка оборудования, монтаж в согласованные сроки, исполнительная документация. Чебоксары и объекты по России.",
  path: "/services/montazh",
  keywords: ["монтаж освещения", "электромонтаж", "Про Свет", "Чебоксары"],
});

export default function MontazhPage() {
  return (
    <>
      <JsonLd
        data={jsonLdService({
          name: "Монтаж систем освещения",
          description:
            "Выполняем монтаж освещения под ключ — от разработки проекта до сдачи объекта.",
          path: "/services/montazh",
        })}
      />
      <JsonLd data={jsonLdFaq(faq)} />

      <Section className="pt-10">
        <Container>
          <Breadcrumbs items={[{ href: "/services", label: "Услуги" }, { label: "Монтаж" }]} />
          <h1 className="max-w-4xl text-4xl font-semibold tracking-[-0.04em] md:text-5xl">
            Монтаж систем освещения
          </h1>
          <p className="mt-5 max-w-3xl text-lg text-muted">
            Выполняем монтаж освещения под ключ — от разработки проекта до сдачи объекта.
          </p>
          <p className="mt-4 max-w-3xl text-lg text-muted">
            Берём на себя поставку оборудования и организацию монтажных работ в согласованные сроки, отвечаем за
            работоспособность и надёжность системы освещения.
          </p>
          <div className="mt-8">
            <Button href="#form">Обсудить монтаж</Button>
          </div>

          <h2 className="mt-16 text-3xl font-semibold tracking-[-0.03em] md:mt-20 md:text-4xl">Как мы работаем</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {process.map((block) => (
              <div key={block.title} className="rounded-[1.75rem] bg-soft p-6 md:p-8">
                <h3 className="text-2xl font-semibold tracking-[-0.03em]">{block.title}</h3>
                <ul className="mt-5 grid gap-3 text-[15px] leading-relaxed text-muted">
                  {block.items.map((item) => (
                    <li key={item} className="flex gap-2">
                      <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-muted/70" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="mt-8">
            <Button href="#form">Обсудить монтаж</Button>
          </div>

          <h2 className="mt-16 text-3xl font-semibold tracking-[-0.03em] md:mt-20 md:text-4xl">Выполненные работы</h2>
          <div className="mt-8 grid gap-4">
            <ServiceCaseCard
              href="/projects/sklad-abk-novocheboksarsk"
              image="/images/projects/sklad-abk-novocheboksarsk/01.jpg"
              alt="Ряды светильников в производственном цехе"
              kicker="Производство"
              title="Производственное здание с АБК площадью более 8 000 м²"
              text="Переработали проект освещения четырёх цехов и трёхэтажного АБК. Согласовали изменения, сократили количество светильников и смонтировали систему."
            />
            <ServiceCaseCard
              image="/images/services/gagarin.jpg"
              alt="Фасад делового центра «Гагарин» вечером"
              kicker="Торгово-офисное здание"
              title="Бизнес-центр «Гагарин»"
              text="Скорректировали проектную документацию, согласовали изменения с проектным институтом, выполнили электромонтаж и сдали работы надзорным органам."
            />
            <ServiceCaseCard
              href="/projects/sto-sytrakassy"
              image="/images/projects/sto-sytrakassy/01.jpg"
              alt="Светильники над рабочими постами станции обслуживания грузовых автомобилей"
              kicker="Автосервис"
              title="Станция обслуживания грузовых автомобилей"
              text="Выполнили освещение под ключ — от проектирования до сдачи объекта."
            />
          </div>
          <Button href="/projects" variant="line" className="mt-8">
            Все проекты
          </Button>

          <h2 className="mt-16 text-3xl font-semibold tracking-[-0.03em] md:mt-20 md:text-4xl">
            Часто задаваемые вопросы
          </h2>
          <div className="mt-8 grid gap-3">
            {faq.map((item) => (
              <details key={item.q} className="group rounded-[1.5rem] border border-line bg-white px-5 py-4">
                <summary className="cursor-pointer list-none text-lg font-semibold tracking-[-0.02em]">
                  {item.q}
                </summary>
                <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-muted">{item.a}</p>
              </details>
            ))}
          </div>
        </Container>
      </Section>

      <CtaBand
        id="form"
        title="Обсудим монтаж освещения"
        text="Оставьте номер телефона — бесплатно проконсультируем и предложим решение для вашего объекта."
        intent="consult"
        submitLabel="Отправить заявку"
      />
    </>
  );
}
