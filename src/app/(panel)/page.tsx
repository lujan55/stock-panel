import Link from "next/link";
import { Suspense } from "react";
import { SalesChart } from "@/components/SalesChart";
import { Card, CardHeader, EmptyState, LoadingCard, PageHeader, StatusBadge, StockBadge } from "@/components/ui";
import { formatDateTime, formatMoney } from "@/lib/format";
import { authedFetch, getCurrentUser } from "@/lib/session";
import type { OrderSummary, Page, Product, SalesSummary } from "@/lib/types";

export default function DashboardPage() {
  return (
    <>
      <PageHeader title="Resumen" subtitle="Cómo viene el negocio en los últimos 30 días." />
      <Suspense fallback={<LoadingCard rows={6} />}>
        <Dashboard />
      </Suspense>
    </>
  );
}

async function Dashboard() {
  const user = await getCurrentUser();
  const isAdmin = user.role === "admin";

  // En paralelo: la API puede estar despertando y no queremos sumar esperas.
  const [sales, lowStock, recent, pending] = await Promise.all([
    isAdmin ? authedFetch<SalesSummary>("/reports/sales") : null,
    authedFetch<Product[]>("/reports/low-stock"),
    authedFetch<Page<OrderSummary>>("/orders", { query: { limit: 6 } }),
    authedFetch<Page<OrderSummary>>("/orders", { query: { status: "pending", limit: 1 } }),
  ]);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {sales ? (
          <>
            <Kpi label="Ingresos" value={formatMoney(sales.revenueCents)} hint="Pedidos pagados y enviados" />
            <Kpi label="Pedidos vendidos" value={String(sales.orders)} />
            <Kpi label="Ticket promedio" value={formatMoney(sales.averageOrderCents)} />
          </>
        ) : (
          <div className="rounded-xl border border-dashed border-border-strong p-5 text-sm text-muted sm:col-span-2 xl:col-span-3">
            Ingresaste como <strong className="text-text">vendedor</strong>: los reportes de ventas son solo para admins.
            Podés tomar pedidos y reponer stock.
          </div>
        )}
        <Kpi
          label="Pendientes de pago"
          value={String(pending.total)}
          hint={pending.total ? "Pedidos esperando confirmación" : "Todo al día"}
          tone={pending.total ? "amber" : "default"}
        />
      </div>

      {sales ? (
        <Card>
          <CardHeader title="Ingresos por día" subtitle="Pasá el mouse por una barra para ver el detalle" />
          <div className="px-3 pt-4 pb-2 sm:px-5">
            <SalesChart summary={sales} />
          </div>
        </Card>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-2">
        {sales ? (
          <Card>
            <CardHeader title="Más vendidos" subtitle="Por ingresos" />
            {sales.topProducts.length ? (
              <ol className="divide-y divide-border">
                {sales.topProducts.map((p, i) => {
                  const share = p.revenueCents / sales.topProducts[0]!.revenueCents;
                  return (
                    <li key={p.productId} className="px-5 py-3">
                      <div className="flex items-baseline justify-between gap-4 text-sm">
                        <Link href={`/productos/${p.productId}`} className="truncate font-medium hover:text-brand">
                          <span className="mr-2 text-muted-2">{i + 1}.</span>
                          {p.name}
                        </Link>
                        <span className="shrink-0 font-medium">{formatMoney(p.revenueCents)}</span>
                      </div>
                      <div className="mt-2 flex items-center gap-3">
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-2">
                          <div className="h-full rounded-full bg-brand" style={{ width: `${share * 100}%` }} />
                        </div>
                        <span className="w-16 text-right text-xs text-muted">{p.units} u.</span>
                      </div>
                    </li>
                  );
                })}
              </ol>
            ) : (
              <EmptyState title="Todavía no hay ventas en este período" />
            )}
          </Card>
        ) : null}

        <Card>
          <CardHeader
            title="Para reponer"
            subtitle="Productos en o debajo de su stock mínimo"
            action={
              <Link href="/productos?lowStock=true" className="text-xs font-medium text-brand hover:underline">
                Ver todos
              </Link>
            }
          />
          {lowStock.length ? (
            <ul className="divide-y divide-border">
              {lowStock.slice(0, 6).map((p) => (
                <li key={p.id}>
                  <Link href={`/productos/${p.id}`} className="flex items-center justify-between gap-4 px-5 py-3 text-sm hover:bg-surface-2">
                    <span className="min-w-0">
                      <span className="block truncate font-medium">{p.name}</span>
                      <span className="text-xs text-muted">
                        {p.sku} · mínimo {p.lowStockThreshold}
                      </span>
                    </span>
                    <span className="flex shrink-0 items-center gap-2">
                      <StockBadge stock={p.stock} low />
                      <span className="w-8 text-right font-semibold">{p.stock}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title="Todo el stock está por encima del mínimo" />
          )}
        </Card>

        <Card className={sales ? "lg:col-span-2" : ""}>
          <CardHeader
            title="Últimos pedidos"
            action={
              <Link href="/pedidos" className="text-xs font-medium text-brand hover:underline">
                Ver todos
              </Link>
            }
          />
          {recent.data.length ? (
            <ul className="divide-y divide-border">
              {recent.data.map((o) => (
                <li key={o.id}>
                  <Link href={`/pedidos/${o.id}`} className="flex items-center justify-between gap-4 px-5 py-3 text-sm hover:bg-surface-2">
                    <span className="min-w-0">
                      <span className="block truncate font-medium">
                        #{o.id} · {o.customerName}
                      </span>
                      <span className="text-xs text-muted">{formatDateTime(o.createdAt)}</span>
                    </span>
                    <span className="flex shrink-0 items-center gap-3">
                      <StatusBadge status={o.status} />
                      <span className="hidden w-28 text-right font-medium sm:block">{formatMoney(o.totalCents)}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title="Todavía no hay pedidos" />
          )}
        </Card>
      </div>
    </div>
  );
}

function Kpi({ label, value, hint, tone = "default" }: { label: string; value: string; hint?: string; tone?: "default" | "amber" }) {
  return (
    <Card className="p-5">
      <p className="text-sm text-muted">{label}</p>
      <p className={`mt-2 text-2xl font-semibold tracking-tight ${tone === "amber" ? "text-amber" : "text-text"}`}>{value}</p>
      {hint ? <p className="mt-1 text-xs text-muted-2">{hint}</p> : null}
    </Card>
  );
}
