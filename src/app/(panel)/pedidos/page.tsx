import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Pagination } from "@/components/Pagination";
import { Card, EmptyState, LoadingCard, PageHeader, StatusBadge } from "@/components/ui";
import { formatDateTime, formatMoney, STATUS_LABEL } from "@/lib/format";
import { authedFetch } from "@/lib/session";
import type { OrderStatus, OrderSummary, Page } from "@/lib/types";

export const metadata: Metadata = { title: "Pedidos" };

const LIMIT = 15;
const STATUSES: OrderStatus[] = ["pending", "paid", "shipped", "cancelled"];

export default function OrdersPage({ searchParams }: PageProps<"/pedidos">) {
  return (
    <>
      <PageHeader
        title="Pedidos"
        subtitle="Del más nuevo al más viejo."
        action={
          <Link href="/pedidos/nuevo" className="btn btn-primary">
            + Nuevo pedido
          </Link>
        }
      />
      <Suspense fallback={<LoadingCard rows={8} />}>
        <OrdersTable searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function OrdersTable({ searchParams }: { searchParams: PageProps<"/pedidos">["searchParams"] }) {
  const sp = await searchParams;
  const raw = Array.isArray(sp.status) ? sp.status[0] : sp.status;
  const status = STATUSES.includes(raw as OrderStatus) ? (raw as OrderStatus) : undefined;
  const page = Math.max(1, Number(Array.isArray(sp.page) ? sp.page[0] : sp.page) || 1);

  const result = await authedFetch<Page<OrderSummary>>("/orders", { query: { status, page, limit: LIMIT } });

  const tabs: { label: string; value?: OrderStatus }[] = [{ label: "Todos" }, ...STATUSES.map((s) => ({ label: STATUS_LABEL[s], value: s }))];

  return (
    <Card>
      <nav aria-label="Filtrar por estado" className="flex gap-1 overflow-x-auto border-b border-border px-3 pt-3">
        {tabs.map((t) => {
          const active = t.value === status;
          return (
            <Link
              key={t.label}
              href={t.value ? `/pedidos?status=${t.value}` : "/pedidos"}
              aria-current={active ? "page" : undefined}
              className={`-mb-px shrink-0 border-b-2 px-3 pb-2.5 text-sm transition-colors ${
                active ? "border-brand font-medium text-text" : "border-transparent text-muted hover:text-text"
              }`}
            >
              {t.label}
            </Link>
          );
        })}
      </nav>

      {result.data.length ? (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-surface-2 text-left text-xs tracking-wide text-muted uppercase">
              <tr>
                <th className="px-5 py-2.5 font-medium">Pedido</th>
                <th className="px-5 py-2.5 font-medium">Cliente</th>
                <th className="hidden px-5 py-2.5 font-medium md:table-cell">Fecha</th>
                <th className="px-5 py-2.5 font-medium">Estado</th>
                <th className="px-5 py-2.5 text-right font-medium">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {result.data.map((o) => (
                <tr key={o.id} className="hover:bg-surface-2">
                  <td className="px-5 py-3">
                    <Link href={`/pedidos/${o.id}`} className="font-medium text-brand hover:underline">
                      #{o.id}
                    </Link>
                  </td>
                  <td className="px-5 py-3">
                    <span className="block font-medium">{o.customerName}</span>
                    <span className="text-xs text-muted">
                      {o.itemCount} {o.itemCount === 1 ? "producto" : "productos"} · {o.createdBy}
                    </span>
                  </td>
                  <td className="hidden px-5 py-3 text-muted md:table-cell">{formatDateTime(o.createdAt)}</td>
                  <td className="px-5 py-3">
                    <StatusBadge status={o.status} />
                  </td>
                  <td className="px-5 py-3 text-right font-medium">{formatMoney(o.totalCents)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState title={status ? `No hay pedidos ${STATUS_LABEL[status].toLowerCase()}s` : "Todavía no hay pedidos"} />
      )}

      <Pagination page={result.page} limit={result.limit} total={result.total} basePath="/pedidos" params={{ status }} />
    </Card>
  );
}
