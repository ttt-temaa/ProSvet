import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

export function ServiceCaseCard({
  href,
  image,
  alt,
  kicker,
  title,
  text,
}: {
  href?: string;
  image: string;
  alt: string;
  kicker: string;
  title: string;
  text: ReactNode;
}) {
  const heading = href ? (
    <Link href={href} className="hover:underline">
      {title}
    </Link>
  ) : (
    title
  );

  const media = (
    <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-white">
      <Image src={image} alt={alt} fill sizes="(max-width: 768px) 100vw, 720px" className="object-cover" />
    </div>
  );

  return (
    <article className="rounded-[1.75rem] bg-soft p-3 sm:p-4">
      {href ? (
        <Link href={href} className="block">
          {media}
        </Link>
      ) : (
        media
      )}
      <div className="px-2 pb-3 pt-4 sm:px-3">
        <p className="text-sm text-muted">{kicker}</p>
        <h3 className="mt-1 text-2xl font-semibold tracking-[-0.03em]">{heading}</h3>
        <p className="mt-2 text-[15px] leading-relaxed text-muted">{text}</p>
      </div>
    </article>
  );
}
