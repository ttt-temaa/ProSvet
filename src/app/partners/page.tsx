import { PlanCompare } from "@/components/designers/PlanCompare";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Button } from "@/components/ui/Button";
import { Container, H2, Section } from "@/components/ui/Container";
import { CtaBand } from "@/components/ui/CtaBand";
import { JsonLd } from "@/components/seo/JsonLd";
import { jsonLdFaq, jsonLdService, pageMeta } from "@/lib/seo";

const useful = [
  {
    title: "Анализ объекта и подбор светильников",
    text: "Анализируем исходные данные объекта и подбираем марку светильников с учётом архитектурных решений, особенностей монтажа и стоимости оборудования.",
  },
  {
    title: "Светотехнические расчёты",
    text: "Определяем типы, количество и расположение светильников для обеспечения норм освещённости и соблюдения требований ПУЭ, СП 52 и СП 439. Учитываем способы монтажа и отделку потолков.",
  },
  {
    title: "Расстановка светильников в AutoCAD",
    text: "Расставляем светильники непосредственно в планах АР и ПЗУ, оформляем в привычном для вас стиле и готовим спецификацию оборудования.",
  },
  {
    title: "Подготовка коммерческих предложений",
    text: "Предоставляем коммерческое предложение с учётом всех модификаций, дополнительных опций и комплектации светильников. Помогаем быстро и корректно осметить оборудование.",
  },
];

const why = [
  {
    title: "Экономия вашего времени",
    text: "Экономим время на разработке раздела ЭОМ.",
    extra: (
      <>
        <p className="mt-3 text-[15px] leading-relaxed text-muted">Сроки подготовки решений:</p>
        <ul className="mt-2 grid gap-1 text-[15px] leading-relaxed text-muted">
          <li>
            Типовая школа: <span className="font-semibold text-ink">1–2 рабочих дня.</span>
          </li>
          <li>
            Производственный объект с АБК: <span className="font-semibold text-ink">до 5 рабочих дней.</span>
          </li>
        </ul>
      </>
    ),
  },
  {
    title: "Инженерная компетентность и практический опыт",
    text: "Хорошо знаем оборудование разных производителей, имеем большой опыт монтажа и сдачи объектов. Учитываем особенности реализации ещё на этапе проектирования.",
  },
  {
    title: "Широкий выбор производителей",
    text: "Работаем с 10+ ведущими российскими производителями. Подбираем лучшие решения с учётом технических требований и бюджета. Стараемся комплектовать объект оборудованием одного завода.",
  },
  {
    title: "Техническая поддержка и сопровождение",
    text: "Консультируем проектировщиков, сметчиков и монтажников на всех этапах проекта, даже в нерабочее время. При необходимости подключаем инженеров заводов-производителей. Обеспечиваем гарантийное обслуживание.",
  },
];

const partners = [
  { name: "FAROS", href: "https://faros.ru/", logo: "/images/designers/partners/faros.svg" },
  { name: "ТМ Проспект", href: "https://prospektlt.ru/", logo: "/images/brands/tm-prospekt.png" },
  { name: "PromLED", href: "https://promled.com/", logo: "/images/designers/partners/promled.svg" },
  { name: "VARTON", href: "https://varton.ru/", logo: "/images/designers/partners/varton.svg" },
  { name: "Niteos", href: "https://niteos.ru/", logo: "/images/designers/partners/niteos.png" },
  { name: "LGT", href: "https://lgtechno.ru/", logo: "/images/designers/partners/lgt.png" },
  { name: "СП-Энерго", href: "https://sp-energo.ru/", logo: "/images/designers/partners/sp-energo.svg" },
  { name: "РСК-Групп", href: "https://xn--c1anqabcet.xn--p1ai/", logo: "/images/designers/partners/rsk-group.svg" },
  { name: "ALFRESCO", href: "https://www.allfresco.ru/", logo: "/images/designers/partners/alfresco.png" },
  { name: "ЭКОС", href: null, logo: "/images/designers/partners/ekos.webp" },
];

const faq = [
  {
    q: "Почему ваши услуги бесплатны?",
    a: "Мы зарабатываем на поставке светильников, поэтому инженерную поддержку предоставляем бесплатно.",
  },
  {
    q: "Обязан ли я использовать предложенное вами оборудование?",
    a: "Мы предлагаем технически и экономически обоснованное решение, а окончательный выбор оборудования всегда остаётся за вами.",
  },
  {
    q: "Можно ли обратиться к вам за отдельной услугой?",
    a: "Да. Вы можете обратиться за консультацией, светотехническим расчётом, подбором оборудования или подготовкой коммерческих предложений.",
  },
  {
    q: "Что делать, если в процессе проектирования изменятся исходные данные?",
    a: "Передайте нам обновлённые чертежи и требования. Согласуем необходимые изменения в светотехнических расчётах, расположении светильников и спецификации.",
  },
  {
    q: "Можно ли сотрудничать с вами на постоянной основе?",
    a: "Мы нацелены на долгосрочное сотрудничество. Как правило, после первого совместного проекта проектировщики продолжают работать с нами и по другим объектам.",
  },
  {
    q: "Что необходимо для начала работы?",
    a: "Отправьте имеющиеся чертежи и кратко опишите задачу. Необходимые исходные данные и технические требования уточним в процессе общения.",
  },
];

export const metadata = pageMeta({
  title: "Для проектировщиков — инженерная поддержка проектов освещения",
  description:
    "Бесплатные светотехнические расчёты, расстановка светильников в AutoCAD и коммерческие предложения для проектировщиков. Чебоксары и регионы РФ.",
  path: "/partners",
  keywords: ["для проектировщиков", "светотехнический расчёт", "расстановка светильников AutoCAD", "Про Свет"],
});

export default function PartnersPage() {
  return (
    <>
      <JsonLd
        data={jsonLdService({
          name: "Инженерная поддержка проектировщиков",
          description:
            "Бесплатно выполняем светотехнические расчёты, расстановку светильников в AutoCAD и подготовку коммерческих предложений.",
          path: "/partners",
        })}
      />
      <JsonLd data={jsonLdFaq(faq)} />

      <Section className="pt-10">
        <Container>
          <Breadcrumbs items={[{ label: "Для проектировщиков" }]} />
          <h1 className="max-w-4xl text-4xl font-semibold tracking-[-0.04em] md:text-5xl">
            Инженерная поддержка проектировщиков
          </h1>
          <div className="mt-6 max-w-3xl space-y-4 text-lg text-muted">
            <p>Экономим ваше время и помогаем находить лучшие решения по освещению.</p>
            <p>
              Берём на себя светотехнические расчёты, расстановку светильников в AutoCAD и подготовку коммерческих
              предложений.
            </p>
            <p className="font-semibold text-ink">Всё это — бесплатно.</p>
          </div>
          <Button href="#zayavka" className="mt-8">
            Передать задачу по освещению
          </Button>

          <H2 className="mt-16 md:mt-20">Чем мы полезны проектировщикам</H2>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {useful.map((item) => (
              <article key={item.title} className="rounded-[1.75rem] bg-soft p-6 md:p-8">
                <h3 className="text-2xl font-semibold tracking-[-0.03em]">{item.title}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-muted">{item.text}</p>
              </article>
            ))}
          </div>

          <H2 className="mt-16 md:mt-20">От чертежа до реализации</H2>
          <p className="mt-4 max-w-3xl text-lg text-muted">
            На примере производственного объекта показываем, как исходный архитектурный план превращается в реализованное
            решение по освещению.
          </p>
          <div className="mt-8">
            <PlanCompare />
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <article className="rounded-[1.75rem] bg-soft p-5 md:p-6">
              <h3 className="text-2xl font-semibold tracking-[-0.03em]">Светотехнический расчёт</h3>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <figure>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/designers/calc-results.webp"
                    alt="Результаты светотехнического расчёта"
                    className="w-full rounded-2xl bg-white"
                  />
                  <figcaption className="mt-2 text-sm text-muted">Результаты расчёта</figcaption>
                </figure>
                <figure>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/designers/calc-3d.webp"
                    alt="Фиктивные цвета освещённости"
                    className="w-full rounded-2xl bg-white"
                  />
                  <figcaption className="mt-2 text-sm text-muted">3D-визуализация</figcaption>
                </figure>
              </div>
            </article>
            <article className="rounded-[1.75rem] bg-soft p-5 md:p-6">
              <h3 className="text-2xl font-semibold tracking-[-0.03em]">Реализованный объект</h3>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/designers/object.webp"
                alt="Фотография производственного объекта"
                className="mt-4 h-[220px] w-full rounded-2xl object-cover md:h-[280px]"
              />
            </article>
          </div>
          <Button href="#zayavka" className="mt-8">
            Получить решение по освещению
          </Button>

          <H2 className="mt-16 md:mt-20">Почему с нами удобно работать</H2>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {why.map((item) => (
              <article key={item.title} className="rounded-[1.75rem] bg-soft p-6 md:p-8">
                <h3 className="text-2xl font-semibold tracking-[-0.03em]">{item.title}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-muted">{item.text}</p>
                {"extra" in item ? item.extra : null}
              </article>
            ))}
          </div>
          <Button href="#zayavka" className="mt-8">
            Обсудить проект
          </Button>

          <H2 className="mt-16 md:mt-20">Наши основные партнёры</H2>
          <p className="mt-4 max-w-3xl text-lg text-muted">
            Мы учитываем сильные стороны разных производителей и предлагаем технически и экономически обоснованные решения
            для каждого объекта.
          </p>
          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
            {partners.map((partner) => {
              const inner = partner.logo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={partner.logo} alt={partner.name} className="max-h-14 max-w-full object-contain" />
              ) : (
                <span className="text-center">
                  <span className="block border-b-2 border-[#4c83c4] pb-1 text-lg font-light tracking-[0.04em]">
                    ПРОСПЕКТ
                  </span>
                  <span className="mt-1 block text-[10px] tracking-[0.08em]">СИСТЕМЫ ОСВЕЩЕНИЯ</span>
                </span>
              );
              const cls =
                "flex h-28 items-center justify-center rounded-3xl border border-line bg-white px-4 py-3 transition hover:border-ink";
              return partner.href ? (
                <a
                  key={partner.name}
                  href={partner.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={partner.name}
                  className={cls}
                >
                  {inner}
                </a>
              ) : (
                <div key={partner.name} className={cls} title={partner.name}>
                  {inner}
                </div>
              );
            })}
          </div>
          <p className="mt-6 max-w-3xl text-lg text-muted">
            Мы не просто знаем характеристики оборудования — мы понимаем особенности его применения на практике. Поэтому
            вы можете доверить нам подбор светильников для своего проекта.
          </p>

          <H2 className="mt-16 md:mt-20">Часто задаваемые вопросы</H2>
          <div className="mt-8 grid gap-3">
            {faq.map((item) => (
              <details key={item.q} className="rounded-3xl border border-line bg-white p-5">
                <summary className="cursor-pointer list-none text-lg font-semibold tracking-[-0.02em]">{item.q}</summary>
                <p className="mt-4 text-sm leading-relaxed text-muted">{item.a}</p>
              </details>
            ))}
          </div>
        </Container>
      </Section>

      <CtaBand
        id="zayavka"
        title="Обсудим ваш проект"
        text="Оставьте номер телефона и кратко опишите задачу. Если есть чертежи, приложите их — остальные детали уточним в процессе общения."
        intent="consult"
        submitLabel="Отправить заявку"
      />
    </>
  );
}
