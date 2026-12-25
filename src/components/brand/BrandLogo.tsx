import { cn } from "@/lib/utils";

const sizes = {
  sm: "max-h-6",
  md: "max-h-8",
  lg: "max-h-14",
} as const;

export function BrandLogo({
  src,
  name,
  size = "lg",
  className,
}: {
  src: string;
  name: string;
  size?: keyof typeof sizes;
  className?: string;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={name} className={cn("w-auto max-w-full object-contain", sizes[size], className)} />
  );
}
