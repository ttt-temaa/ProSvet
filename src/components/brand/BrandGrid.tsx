import Link from "next/link";
import { brands } from "@/data/brands";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { cn } from "@/lib/utils";

export function BrandGrid({ active }: { active?: string }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
      {brands.map((b) => (
        <Link
          key={b.slug}
          href={`/catalog?brand=${b.slug}`}
          title={b.name}
          className={cn(
            "grid h-24 place-items-center rounded-2xl border bg-white px-4 transition hover:border-ink",
            active === b.slug ? "border-ink" : "border-line",
          )}
        >
          <BrandLogo src={b.logo} name={b.name} size="lg" />
        </Link>
      ))}
    </div>
  );
}
