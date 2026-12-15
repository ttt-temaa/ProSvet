import Image from "next/image";
import Link from "next/link";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Button } from "@/components/ui/Button";
import { Container, Section } from "@/components/ui/Container";
import { CtaBand } from "@/components/ui/CtaBand";
import { JsonLd } from "@/components/seo/JsonLd";
import { jsonLdService, pageMeta } from "@/lib/seo";

const when = [
  "Недостаточная освещённость рабочих мест, помещений и территорий",
  "Ошибки при выполнении точных операций и контроле качества продукции из-за недостаточного освещения",
  "Частый выход светильников из строя",
  "Высокие расходы на электроэнергию и обслуживание освещения",
  "Сложность обслуживания светильников на высоте",
];

const result = [
  "Информацию о соответствии существующего освещения нормативным требованиям",
  "Рекомендации по повышению качества и надёжности освещения",
  "Техническое решение с подбором светильников",
  "Расчёт экономии электроэнергии и эксплуатационных расходов",
  "Расчёт стоимости модернизации и срока её окупаемости",
];

const steps = [
  {
    n: "1",
    title: "Обсуждаем вашу задачу",
    items: [
      "Согласовываем дату и время выезда специалиста на объект",
      "Уточняем особенности помещений и производственных процессов, а также ваши пожелания по освещению",
    ],
  },
  {
    n: "2",
    title: "Обследуем объект",
    items: [
      "Обследуем существующее осветительное оборудование, определяем его энергопотребление и возможности модернизации",
      "Проводим замеры освещённости люксметром",
    ],
  },
  {
    n: "3",
    title: "Разрабатываем техническое решение",
    items: [
      "Выполняем светотехнические расчёты и подбираем светильники российского производства с гарантией от 5 лет с учётом нормативных требований",
      "Максимально используем существующие кабельные линии и места установки светильников, чтобы снизить затраты на модернизацию",
    ],
  },
  {
    n: "4",
    title: "Предоставляем коммерческое предложение",
    items: [
      "Рассчитываем экономию электроэнергии и срок окупаемости модернизации",
      "Предоставляем коммерческое предложение на поставку светильников и при необходимости на монтажные работы",
    ],
  },
];

export const metadata = pageMeta({
  title: "Бесплатный аудит освещения",
  description:
    "Бесплатный аудит освещения: замеры освещённости, техническое решение, расчёт экономии и окупаемости. Без обязательств по покупке оборудования.",
  path: "/services/besplatnyy-audit",
  keywords: ["аудит освещения", "бесплатный аудит", "замеры освещённости", "Про Свет"],
});

export default function AuditPage() {
  return (
    <>
      <JsonLd
        data={jsonLdService({
          name: "Бесплатный аудит освещения",
          description:
            "Обследуем существующую систему освещения, проводим замеры освещённости, выполняем технические и экономические расчёты.",
          path: "/services/besplatnyy-audit",
        })}
      />

      <Section className="pt-10">
        <Container>
          <Breadcrumbs items={[{ href: "/services", label: "Услуги" }, { label: "Бесплатный аудит" }]} />
          <h1 className="max-w-4xl text-4xl font-semibold tracking-[-0.04em] md:text-5xl">
            Бесплатный аудит освещения
          </h1>
          <p className="mt-5 max-w-3xl text-lg text-muted">
            Помогаем улучшить качество и надёжность освещения, снизить затраты на электроэнергию и обслуживание.
          </p>
          <p className="mt-4 max-w-3xl text-lg text-muted">
            Обследуем существующую систему освещения, проводим замеры освещённости, выполняем технические и
            экономические расчёты.
          </p>
          <div className="mt-8">
            <Button href="#form">Заказать бесплатный аудит</Button>
          </div>

          <div className="mt-16 grid gap-4 md:mt-20 md:grid-cols-2">
            <div className="rounded-[1.75rem] bg-soft p-6 md:p-8">
              <h2 className="text-2xl font-semibold tracking-[-0.03em]">Когда необходим аудит освещения</h2>
              <ul className="mt-5 grid gap-3 text-[15px] leading-relaxed text-muted">
                {when.map((item) => (
                  <li key={item} className="flex gap-2">
                    <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-muted/70" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-[1.75rem] bg-soft p-6 md:p-8">
              <h2 className="text-2xl font-semibold tracking-[-0.03em]">Что вы получите по результатам аудита</h2>
              <ul className="mt-5 grid gap-3 text-[15px] leading-relaxed text-muted">
                {result.map((item) => (
                  <li key={item} className="flex gap-2">
                    <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-muted/70" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <h2 className="mt-16 text-3xl font-semibold tracking-[-0.03em] md:mt-20 md:text-4xl">Реализованные объекты</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            <Link
              href="/projects/masterproff"
              className="overflow-hidden rounded-[1.75rem] bg-soft p-3 transition hover:bg-line/60 sm:p-4"
            >
              <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-white">
                <Image
                  src="/images/projects/masterproff/01.jpg"
                  alt="Производственный цех Masterproff после модернизации освещения"
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
              <div className="px-2 pb-3 pt-4 sm:px-3">
                <h3 className="text-2xl font-semibold tracking-[-0.03em]">Masterproff</h3>
                <p className="mt-2 text-[15px] text-muted">Модернизация освещения производственного помещения</p>
                <ul className="mt-4 grid gap-2 text-[15px] leading-relaxed text-muted">
                  <li>
                    Повысили освещённость с <span className="font-semibold text-ink">250 до 500 лк</span>
                  </li>
                  <li>
                    Сократили количество светильников <span className="font-semibold text-ink">в 3 раза</span>
                  </li>
                </ul>
              </div>
            </Link>
            <Link
              href="/projects/kuzovnoy-lada-novocheboksarsk"
              className="overflow-hidden rounded-[1.75rem] bg-soft p-3 transition hover:bg-line/60 sm:p-4"
            >
              <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-white">
                <Image
                  src="/images/projects/kuzovnoy-lada-novocheboksarsk/01.jpg"
                  alt="Участки ремонта Лада-Чебоксары после модернизации освещения"
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
              <div className="px-2 pb-3 pt-4 sm:px-3">
                <h3 className="text-2xl font-semibold tracking-[-0.03em]">Лада-Чебоксары</h3>
                <p className="mt-2 text-[15px] text-muted">Модернизация освещения участков ремонта автомобилей</p>
                <ul className="mt-4 grid gap-2 text-[15px] leading-relaxed text-muted">
                  <li>
                    Повысили освещённость с <span className="font-semibold text-ink">300 до 500 лк</span>
                  </li>
                  <li>
                    Снизили энергопотребление <span className="font-semibold text-ink">в 2 раза</span>
                  </li>
                </ul>
              </div>
            </Link>
          </div>
          <Button href="#form" className="mt-8">
            Заказать бесплатный аудит
          </Button>

          <h2 className="mt-16 text-3xl font-semibold tracking-[-0.03em] md:mt-20 md:text-4xl">
            Как проходит бесплатный аудит освещения
          </h2>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {steps.map((step) => (
              <div key={step.n} className="rounded-[1.75rem] bg-soft p-6 md:p-8">
                <p className="text-sm text-muted">{step.n}.</p>
                <h3 className="mt-1 text-2xl font-semibold tracking-[-0.03em]">{step.title}</h3>
                <ul className="mt-5 grid gap-3 text-[15px] leading-relaxed text-muted">
                  {step.items.map((item) => (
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
            Получите готовое техническое решение и экономические расчёты{" "}
            <span className="font-semibold text-ink">бесплатно</span>, без обязательств по приобретению оборудования.
          </p>
        </Container>
      </Section>

      <CtaBand
        id="form"
        title="Закажите бесплатный аудит освещения"
        text="Оставьте номер телефона — согласуем удобное для вас время выезда специалиста на объект."
        intent="consult"
        submitLabel="Отправить заявку"
      />
    </>
  );
}
