import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Pagination } from "@/components/Pagination";
import { Card, EmptyState, LoadingCard, PageHeader, StockBadge } from "@/components/ui";
import { formatMoney } from "@/lib/format";
import { authedFetch, getCurrentUser } from "@/lib/session";
import type { Page, Product } from "@/lib/types";

export const metadata: Metadata = { title: "Productos" };

const LIMIT = 15;

export default function ProductsPage({ searchParams }: PageProps<"/productos">) {
  return (
    <>
      <PageHeader
        title="Productos"
        subtitle="Catálogo, precios y stock disponible."
        action={
          <Suspense fallback={null}>
            <NewProductButton />
          </Suspense>
        }
      />
      <Suspense fallback={<LoadingCard rows={8} />}>
        <ProductsTable searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function NewProductButton() {
  const user = await getCurrentUser();
  if (user.role !== "admin") return null;
  return (
    <Link href="/productos/nuevo" className="btn btn-primary">
      + Nuevo producto
    </Link>
  );
}

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

async function ProductsTable({ searchParams }: { searchParams: PageProps<"/productos">["searchParams"] }) {
  const sp = await searchParams;
  const q = one(sp.q)?.trim() || undefined;
  const lowStock = one(sp.lowStock) === "true" ? "true" : undefined;
  const includeInactive = one(sp.includeInactive) === "true" ? "true" : undefined;
  const page = Math.max(1, Number(one(sp.page)) || 1);

  const result = await authedFetch<Page<Product>>("/products", {
    query: { q, lowStock, includeInactive, page, limit: LIMIT },
  });

  return (
    <Card>
      {/* Filtros: un formulario GET común, así los filtros quedan en la URL y se pueden compartir */}
      <form className="flex flex-wrap items-center gap-3 border-b border-border px-5 py-4" role="search">
        <input
          name="q"
          defaultValue={q}
          placeholder="Buscar por nombre o SKU…"
          aria-label="Buscar productos"
          className="field max-w-xs"
        />
        <label className="flex items-center gap-2 text-sm text-muted">
          <input type="checkbox" name="lowStock" value="true" defaultChecked={!!lowStock} className="h-4 w-4 accent-brand" />
          Solo stock bajo
        </label>
        <label className="flex items-center gap-2 text-sm text-muted">
          <input
            type="checkbox"
            name="includeInactive"
            value="true"
            defaultChecked={!!includeInactive}
            className="h-4 w-4 accent-brand"
          />
          Incluir dados de baja
        </label>
        <button type="submit" className="btn btn-secondary">
          Filtrar
        </button>
        {q || lowStock || includeInactive ? (
          <Link href="/productos" className="text-sm text-muted hover:text-text">
            Limpiar
          </Link>
        ) : null}
      </form>

      {result.data.length ? (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-surface-2 text-left text-xs font-medium tracking-wide text-muted uppercase">
              <tr>
                <th className="px-5 py-2.5 font-medium">Producto</th>
                <th className="px-5 py-2.5 font-medium">SKU</th>
                <th className="px-5 py-2.5 text-right font-medium">Precio</th>
                <th className="px-5 py-2.5 text-right font-medium">Stock</th>
                <th className="px-5 py-2.5 font-medium">
                  <span className="sr-only">Estado</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {result.data.map((p) => (
                <tr key={p.id} className={`hover:bg-surface-2 ${p.active ? "" : "opacity-60"}`}>
                  <td className="px-5 py-3">
                    <Link href={`/productos/${p.id}`} className="font-medium text-text hover:text-brand">
                      {p.name}
                    </Link>
                  </td>
                  <td className="px-5 py-3 font-mono text-xs text-muted">{p.sku}</td>
                  <td className="px-5 py-3 text-right">{formatMoney(p.priceCents)}</td>
                  <td className={`px-5 py-3 text-right font-semibold ${p.stock === 0 ? "text-red" : p.lowStock ? "text-amber" : ""}`}>
                    {p.stock}
                  </td>
                  <td className="px-5 py-3">
                    {p.active ? (
                      <StockBadge stock={p.stock} low={p.lowStock} />
                    ) : (
                      <span className="rounded-full bg-surface-2 px-2 py-0.5 text-xs text-muted">Dado de baja</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState title="No hay productos que coincidan">Probá con otra búsqueda o quitá los filtros.</EmptyState>
      )}

      <Pagination
        page={result.page}
        limit={result.limit}
        total={result.total}
        basePath="/productos"
        params={{ q, lowStock, includeInactive }}
      />
    </Card>
  );
}
