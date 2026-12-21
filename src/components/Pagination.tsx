import Link from "next/link";

/** Paginación por query string: conserva los filtros y cambia solo `page`. */
export function Pagination({
  page,
  limit,
  total,
  basePath,
  params,
}: {
  page: number;
  limit: number;
  total: number;
  basePath: string;
  params: Record<string, string | undefined>;
}) {
  const pages = Math.max(1, Math.ceil(total / limit));
  const href = (p: number) => {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) if (v) qs.set(k, v);
    if (p > 1) qs.set("page", String(p));
    const s = qs.toString();
    return s ? `${basePath}?${s}` : basePath;
  };
  const from = total ? (page - 1) * limit + 1 : 0;
  const to = Math.min(page * limit, total);

  return (
    <div className="flex items-center justify-between gap-4 border-t border-border px-5 py-3 text-sm text-muted">
      <span>
        {from}–{to} de {total}
      </span>
      <div className="flex gap-2">
        {page > 1 ? (
          <Link href={href(page - 1)} className="btn btn-secondary px-3 py-1.5">
            Anterior
          </Link>
        ) : null}
        {page < pages ? (
          <Link href={href(page + 1)} className="btn btn-secondary px-3 py-1.5">
            Siguiente
          </Link>
        ) : null}
      </div>
    </div>
  );
}
