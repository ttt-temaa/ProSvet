export type ReviewLetter = {
  slug: string;
  organization: string;
  quote: string;
  signer: string;
  role: string;
  preview: string;
  thumb: string;
  pdf: string;
};

export const reviews: ReviewLetter[] = [
  {
    slug: "bresler",
    organization: "ООО «Технопарк БРЕСЛЕР»",
    quote:
      "«Мы ценим то, что наше сотрудничество не ограничивается поставкой оборудования. Ваши специалисты разрабатывают несколько вариантов светотехнических решений…»",
    signer: "А. А. Поливцев",
    role: "Генеральный директор",
    preview: "/images/letters/bresler.jpg",
    thumb: "/images/letters/bresler-thumb.jpg",
    pdf: "/letters/bresler.pdf",
  },
  {
    slug: "stroyremservis",
    organization: "ООО «Стройремсервис»",
    quote:
      "«Ценим помощь ваших специалистов в анализе и корректировке проектной документации, подборе светильников с учётом назначения помещений и требований к их освещению…»",
    signer: "Н. А. Терентьев",
    role: "Директор",
    preview: "/images/letters/stroyremservis.jpg",
    thumb: "/images/letters/stroyremservis-thumb.jpg",
    pdf: "/letters/stroyremservis.pdf",
  },
  {
    slug: "remtehservis",
    organization: "ООО «Ремтехсервис»",
    quote:
      "«Работы выполнены качественно и в согласованные сроки. Объект прошёл необходимые проверки надзорными органами и введён в эксплуатацию.»",
    signer: "М. Ф. Школьник",
    role: "Директор",
    preview: "/images/letters/remtehservis.jpg",
    thumb: "/images/letters/remtehservis-thumb.jpg",
    pdf: "/letters/remtehservis.pdf",
  },
];
