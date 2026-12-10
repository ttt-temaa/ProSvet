import { LeadForm, type LeadIntent } from "@/components/forms/LeadForm";
import { Container } from "@/components/ui/Container";

export function CtaBand({
  title = "Расскажите о вашем объекте — предложим решение",
  text = "Инженерный разбор задачи, несколько вариантов оборудования и понятный следующий шаг — без привязки к одному бренду.",
  intent = "kp",
  submitLabel,
  id,
}: {
  title?: string;
  text?: string;
  intent?: LeadIntent;
  submitLabel?: string;
  id?: string;
}) {
  return (
    <section id={id} className="scroll-mt-24 bg-ink py-16 text-white md:py-20">
      <Container className="grid items-start gap-10 md:grid-cols-2">
        <div>
          <h2 className="text-3xl font-semibold tracking-[-0.03em] md:text-4xl">{title}</h2>
          <p className="mt-4 max-w-md text-white/70">{text}</p>
        </div>
        <div className="rounded-3xl bg-white p-5 text-ink">
          <LeadForm intent={intent} compact={intent === "callback"} submitLabel={submitLabel} />
        </div>
      </Container>
    </section>
  );
}
