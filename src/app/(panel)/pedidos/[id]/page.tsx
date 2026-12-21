import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Card, CardHeader, LoadingCard, StatusBadge } from "@/components/ui";
import { ApiError } from "@/lib/api";
import { formatDateTime, formatMoney } from "@/lib/format";
import { authedFetch } from "@/lib/session";
import type { Order } from "@/lib/types";
import { StatusActions } from "./StatusActions";

export const metadata: Metadata = { title: "Pedido" };

export default function OrderPage({ params, searchParams }: PageProps<"/pedidos/[id]">) {
  return (
    <>
      <Link href="/pedidos" className="text-sm text-muted hover:text-text">
        ← Pedidos
      </Link>
      <div className="mt-3">
        <Suspense fallback={<LoadingCard rows={5} />}>
          <OrderDetail params={params} searchParams={searchParams} />
        </Suspense>
      </div>
    </>
  );
}

async function OrderDetail({ params, searchParams }: Pick<PageProps<"/pedidos/[id]">, "params" | "searchParams">) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  if (!/^\d+$/.test(id)) notFound();
  const order = await authedFetch<Order>(`/orders/${id}`).catch((err) => {
    if (err instanceof ApiError && err.status === 404) notFound();
    throw err;
  });

  return (
    <>
      {sp.creado ? (
        <p role="status" className="mb-5 rounded-lg border border-green/25 bg-green-soft px-4 py-3 text-sm text-green">
          Pedido creado. El stock ya se descontó.
        </p>
      ) : null}

      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-semibold tracking-tight">Pedido #{order.id}</h1>
            <StatusBadge status={order.status} />
          </div>
          <p className="mt-1 text-sm text-muted">
            Creado el {formatDateTime(order.createdAt)} por {order.createdBy}
          </p>
        </div>
        <StatusActions orderId={order.id} status={order.status} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Card>
          <CardHeader title="Productos" />
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-surface-2 text-left text-xs tracking-wide text-muted uppercase">
                <tr>
                  <th className="px-5 py-2.5 font-medium">Producto</th>
                  <th className="px-5 py-2.5 text-right font-medium">Cant.</th>
                  <th className="px-5 py-2.5 text-right font-medium">Precio</th>
                  <th className="px-5 py-2.5 text-right font-medium">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {order.items.map((item) => (
                  <tr key={item.productId}>
                    <td className="min-w-48 px-5 py-3">
                      <Link href={`/productos/${item.productId}`} className="font-medium hover:text-brand">
                        {item.name}
                      </Link>
                      <span className="block font-mono text-xs text-muted">{item.sku}</span>
                    </td>
                    <td className="px-5 py-3 text-right">{item.quantity}</td>
                    <td className="px-5 py-3 text-right text-muted">{formatMoney(item.unitPriceCents)}</td>
                    <td className="px-5 py-3 text-right font-medium">{formatMoney(item.subtotalCents)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t border-border">
                  <td colSpan={3} className="px-5 py-4 text-right text-muted">
                    Total
                  </td>
                  <td className="px-5 py-4 text-right text-lg font-semibold">{formatMoney(order.totalCents)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </Card>

        <Card>
          <CardHeader title="Cliente" />
          <dl className="space-y-4 p-5 text-sm">
            <div>
              <dt className="text-xs text-muted">Nombre</dt>
              <dd className="mt-0.5 font-medium">{order.customerName}</dd>
            </div>
            {order.customerEmail ? (
              <div>
                <dt className="text-xs text-muted">Email</dt>
                <dd className="mt-0.5">{order.customerEmail}</dd>
              </div>
            ) : null}
            {order.notes ? (
              <div>
                <dt className="text-xs text-muted">Notas</dt>
                <dd className="mt-0.5 whitespace-pre-line">{order.notes}</dd>
              </div>
            ) : null}
            <div>
              <dt className="text-xs text-muted">Última actualización</dt>
              <dd className="mt-0.5">{formatDateTime(order.updatedAt)}</dd>
            </div>
          </dl>
        </Card>
      </div>
    </>
  );
}
