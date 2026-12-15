import Image from "next/image";
import Link from "next/link";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Button } from "@/components/ui/Button";
import { Container, Section } from "@/components/ui/Container";
import { CtaBand } from "@/components/ui/CtaBand";
import { JsonLd } from "@/components/seo/JsonLd";
import { jsonLdService, pageMeta } from "@/lib/seo";

const tasks = [
  {
    title: "Нет проекта",
    items: [
      "Не устраивает действующая система освещения",
      "Не знаете, как правильно организовать освещение",
      "Не знаете, какие светильники выбрать и сколько их потребуется",
      "Не знаете, во сколько обойдётся освещение",
    ],
  },
  {
    title: "Есть проект",
    items: [
      "Не уверены в правильности выбора и количества заложенных светильников",
      "Стоимость оборудования превышает ваш бюджет",
      "Не устраивают сроки поставки проектного оборудования",
      "Возникают технические вопросы в процессе и после реализации проекта",
    ],
  },
];

const offer = [
  {
    title: "Разрабатываем решение с нуля",
    items: [
      "Изучаем особенности объекта и ваши пожелания",
      "Выполняем светотехнический расчёт с учётом норм освещённости для каждой зоны объекта",
      "Учитываем существующие точки установки светильников и кабельные линии",
      "Предлагаем 2–3 оптимальных варианта освещения под разный бюджет",
    ],
  },
  {
    title: "Улучшаем проект и сокращаем затраты",
    items: [
      "Проверяем проект, выявляем ошибки и неточности",
      "Оптимизируем количество и расположение светильников на основе светотехнического расчёта",
      "Сокращаем затраты на светильники, кабель, кабеленесущие системы и монтаж",
      "При необходимости предлагаем полностью новое техническое решение",
    ],
  },
  {
    title: "Учитываем бюджет и сроки",
    items: [
      "Подбираем оборудование из ассортимента более 10 российских производителей",
      "Не ограничиваем ваш выбор продукцией конкретного производителя",
      "Предлагаем наиболее выгодное решение по стоимости, техническим характеристикам и срокам поставки",
      "Называем реальные сроки и не даём невыполнимых обещаний",
    ],
  },
  {
    title: "Оказываем всестороннюю техническую поддержку",
    items: [
      "Консультируем на всех этапах реализации проекта — от проектирования до завершения монтажа",
      "Прорабатываем технические решения по всей системе электроосвещения — от светильников до щитового оборудования",
      "Продолжаем оказывать техническую поддержку в процессе эксплуатации оборудования",
    ],
  },
];

const results = [
  { value: "300 → 600 лк", text: "Повысили освещённость" },
  { value: "−20%", text: "Сократили количество светильников и суммарную установленную мощность" },
  { value: "−25%", text: "Уменьшили объём прокладки кабеля" },
  { value: "−35%", text: "Сократили объём монтажа кабеленесущих лотков" },
  {
    value: "−20%",
    text: "Дополнительно снизили стоимость кабеленесущих систем за счёт применения более доступного аналога с равнозначными характеристиками.",
  },
  { value: "5 лет", text: "Гарантия на светильники" },
];

const serviceByObject = [
  {
    title: "Офисные и общественные помещения",
    text: "Оперативно восстановим освещение — направим сервисную бригаду или предоставим подменный светильник.",
  },
  {
    title: "Промышленность, склады и улица",
    text: "Доставим новый светильник непосредственно на объект и заберём неисправный за свой счёт.",
  },
  {
    title: "Зоны с повышенными требованиями к надёжности освещения",
    text: "Готовы сформировать подменный фонд светильников на нашем складе. При наличии согласованного подменного фонда срок реакции — несколько часов.",
  },
];

export const metadata = pageMeta({
  title: "Инженерная поддержка",
  description:
    "Комплексная инженерная поддержка при поставке светильников: проверка проекта или решение с нуля, подбор оборудования, сервис и гарантия от 5 лет. Бесплатно.",
  path: "/services/inzhenernaya-podderzhka",
  keywords: ["инженерная поддержка", "светотехнический расчёт", "гарантия на светильники", "Про Свет"],
});

export default function EngineeringSupportPage() {
  return (
    <>
      <JsonLd
        data={jsonLdService({
          name: "Комплексная инженерная поддержка",
          description:
            "Поставляем светильники и бесплатно оказываем инженерную поддержку — от разработки технического решения до эксплуатации оборудования.",
          path: "/services/inzhenernaya-podderzhka",
        })}
      />

      <Section className="pt-10">
        <Container>
          <Breadcrumbs items={[{ href: "/services", label: "Услуги" }, { label: "Инженерная поддержка" }]} />
          <h1 className="max-w-4xl text-4xl font-semibold tracking-[-0.04em] md:text-5xl">
            Комплексная инженерная поддержка
          </h1>
          <p className="mt-5 max-w-3xl text-lg text-muted">
            Поставляем светильники и бесплатно оказываем инженерную поддержку — от разработки технического решения до
            эксплуатации оборудования.
          </p>
          <p className="mt-4 max-w-3xl text-lg text-muted">
            Проверим проект или разработаем решение с нуля, подберём оборудование с учётом особенностей объекта,
            требуемой освещённости и вашего бюджета.
          </p>
          <div className="mt-8">
            <Button href="#form">Получить техническое решение</Button>
          </div>

          <h2 className="mt-16 text-3xl font-semibold tracking-[-0.03em] md:mt-20 md:text-4xl">
            С какими задачами мы помогаем?
          </h2>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {tasks.map((block) => (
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

          <h2 className="mt-16 text-3xl font-semibold tracking-[-0.03em] md:mt-20 md:text-4xl">Что мы предлагаем</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {offer.map((block) => (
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
          <p className="mt-8 max-w-3xl text-lg text-muted">
            Всю инженерную поддержку оказываем <span className="font-semibold text-ink">бесплатно</span>.
          </p>
          <div className="mt-6">
            <Button href="#form">Получить техническое решение</Button>
          </div>

          <h2 className="mt-16 text-3xl font-semibold tracking-[-0.03em] md:mt-20 md:text-4xl">
            Инженерная поддержка на практике
          </h2>
          <article className="mt-8 rounded-[1.75rem] bg-soft p-5 md:p-8">
            <h3 className="text-2xl font-semibold tracking-[-0.03em] md:text-3xl">
              Производственное здание с АБК площадью более 8 000 м²
            </h3>
            <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-start">
              <Link href="/projects/sklad-abk-novocheboksarsk" className="relative block aspect-[16/10] overflow-hidden rounded-2xl bg-white">
                <Image
                  src="/images/projects/sklad-abk-novocheboksarsk/01.jpg"
                  alt="Производственное здание с АБК после переработки проекта освещения"
                  fill
                  sizes="(max-width: 1024px) 100vw, 45vw"
                  className="object-cover"
                />
              </Link>
              <div>
                <h4 className="text-xl font-semibold">Задача</h4>
                <p className="mt-2 text-muted">Улучшить проект освещения производственных помещений.</p>
                <h4 className="mt-6 text-xl font-semibold">Наше решение</h4>
                <p className="mt-2 text-muted">
                  Переработали проект освещения, согласовали изменения с проектировщиком, заменили китайские светильники
                  российскими.
                </p>
              </div>
            </div>
            <h4 className="mt-8 text-xl font-semibold">Результат</h4>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {results.map((item) => (
                <div key={item.text} className="rounded-2xl bg-white p-4">
                  <p className="text-2xl font-semibold tracking-[-0.03em]">{item.value}</p>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{item.text}</p>
                </div>
              ))}
            </div>
            <p className="mt-5 text-muted">Объект успешно сдан Минстрою и Ростехнадзору.</p>
          </article>

          <h2 className="mt-16 text-3xl font-semibold tracking-[-0.03em] md:mt-20 md:text-4xl">
            Сервис, на который можно положиться
          </h2>
          <p className="mt-4 max-w-3xl text-lg text-muted">
            Гарантия — это не просто обещание, а наша ответственность за поставленное оборудование.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className="rounded-[1.75rem] bg-soft p-6 md:p-8">
              <p className="text-3xl font-semibold tracking-[-0.04em]">От 5 лет</p>
              <p className="mt-2 text-muted">Гарантия на светильники</p>
            </div>
            <div className="rounded-[1.75rem] bg-soft p-6 md:p-8">
              <p className="text-3xl font-semibold tracking-[-0.04em]">1 рабочий день</p>
              <p className="mt-2 text-muted">Срок реакции на обращение</p>
            </div>
          </div>
          <div className="mt-4 grid gap-4">
            <div className="rounded-[1.75rem] bg-soft p-6 md:p-8">
              <h3 className="text-2xl font-semibold tracking-[-0.03em]">
                Для обращения по гарантии достаточно одного сообщения
              </h3>
              <p className="mt-3 text-muted">
                Просто отправьте фото или видео неисправного светильника своему персональному менеджеру в мессенджер
                или на почту.
              </p>
              <p className="mt-3 text-muted">
                Мы всё сделаем за вас сами. Вам не придётся обращаться к производителю, организовывать ремонт или замену,
                оформлять акты и накладные.
              </p>
            </div>
            <div className="rounded-[1.75rem] bg-soft p-6 md:p-8">
              <h3 className="text-2xl font-semibold tracking-[-0.03em]">
                Ремонт или замена бракованных светильников — за наш счёт
              </h3>
              <p className="mt-3 text-muted">
                Не затягиваем решение гарантийных вопросов. Наша первоочередная задача — максимально быстро восстановить
                работоспособность вашего освещения.
              </p>
            </div>
            <div className="rounded-[1.75rem] bg-soft p-6 md:p-8">
              <h3 className="text-2xl font-semibold tracking-[-0.03em]">Остаёмся с вами и после окончания гарантии</h3>
              <p className="mt-3 text-muted">
                При необходимости поможем восстановить работоспособность светильников — выполним ремонт, поставим
                комплектующие и проконсультируем ваших технических специалистов.
              </p>
            </div>
          </div>
          <h3 className="mt-10 text-2xl font-semibold tracking-[-0.03em]">Сервис с учётом специфики вашего объекта</h3>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {serviceByObject.map((item) => (
              <div key={item.title} className="rounded-[1.75rem] bg-soft p-6">
                <h4 className="text-lg font-semibold tracking-[-0.02em]">{item.title}</h4>
                <p className="mt-3 text-sm leading-relaxed text-muted">{item.text}</p>
              </div>
            ))}
          </div>
        </Container>
      </Section>

      <CtaBand
        id="form"
        title="Обсудим вашу задачу"
        text="Расскажите нам о вашем объекте или направьте проектную документацию. Изучим вашу задачу и предложим оптимальное техническое решение — бесплатно."
        intent="consult"
        submitLabel="Получить техническое решение"
      />
    </>
  );
}
