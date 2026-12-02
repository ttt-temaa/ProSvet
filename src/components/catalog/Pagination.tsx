export function Pagination({
  page,
  pages,
  hrefFor,
}: {
  page: number;
  pages: number;
  hrefFor: (p: number) => string;
}) {
  if (pages <= 1) return null;
  const nums = Array.from({ length: pages }, (_, i) => i + 1).filter(
    (n) => n === 1 || n === pages || Math.abs(n - page) <= 2,
  );
  const items: (number | "…")[] = [];
  nums.forEach((n, i) => {
    if (i && n - nums[i - 1] > 1) items.push("…");
    items.push(n);
  });
  return (
    <nav className="mt-8 flex flex-wrap items-center gap-2" aria-label="Страницы каталога">
      {page > 1 && (
        <a href={hrefFor(page - 1)} className="rounded-full border border-line px-4 py-2 text-sm">
          Назад
        </a>
      )}
      {items.map((n, i) =>
        n === "…" ? (
          <span key={`e${i}`} className="px-2 text-muted">
            …
          </span>
        ) : (
          <a
            key={n}
            href={hrefFor(n)}
            className={`rounded-full px-4 py-2 text-sm ${n === page ? "bg-ink text-white" : "border border-line"}`}
          >
            {n}
          </a>
        ),
      )}
      {page < pages && (
        <a href={hrefFor(page + 1)} className="rounded-full border border-line px-4 py-2 text-sm">
          Далее
        </a>
      )}
    </nav>
  );
}
