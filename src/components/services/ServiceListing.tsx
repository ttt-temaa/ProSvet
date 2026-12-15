import Link from "next/link";
import { serviceListing } from "@/data/services";
import { AuditShowcase } from "@/components/services/AuditShowcase";
import { Button } from "@/components/ui/Button";

export function ServiceListing() {
  const featured = serviceListing[0];
  const rest = serviceListing.slice(1);

  return (
    <div>
      <article className="rounded-[1.75rem] bg-soft p-6 md:p-8">
        <div className="grid items-center gap-8 lg:grid-cols-2">
          <div>
            <h2 className="text-2xl font-semibold tracking-[-0.03em] md:text-3xl">{featured.title}</h2>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-muted">{featured.text}</p>
            <Button href={`/services/${featured.slug}`} className="mt-6">
              Подробнее →
            </Button>
          </div>
          <AuditShowcase />
        </div>
      </article>

      <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {rest.map((s) => (
          <Link
            key={s.slug}
            href={`/services/${s.slug}`}
            className="flex flex-col rounded-[1.75rem] bg-soft p-6 transition hover:bg-line/70 md:p-8"
          >
            <h2 className="text-xl font-semibold tracking-[-0.03em]">{s.title}</h2>
            <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">{s.text}</p>
            <span className="mt-6 inline-block text-sm font-semibold">Подробнее →</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
