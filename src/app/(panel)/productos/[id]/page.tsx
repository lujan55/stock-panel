import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Card, CardHeader, EmptyState, LoadingCard, StockBadge } from "@/components/ui";
import { ApiError } from "@/lib/api";
import { formatDateTime, formatMoney, REASON_LABEL } from "@/lib/format";
import { authedFetch, getCurrentUser } from "@/lib/session";
import type { ProductDetail } from "@/lib/types";
import { EditProductForm } from "./EditProductForm";
import { StockForm } from "./StockForm";

export const metadata: Metadata = { title: "Producto" };

export default function ProductPage({ params }: PageProps<"/productos/[id]">) {
  return (
    <>
      <Link href="/productos" className="text-sm text-muted hover:text-text">
        ← Productos
      </Link>
      <div className="mt-3">
        <Suspense fallback={<LoadingCard rows={6} />}>
          <Product params={params} />
        </Suspense>
      </div>
    </>
  );
}

async function Product({ params }: { params: PageProps<"/productos/[id]">["params"] }) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();

  const [user, product] = await Promise.all([
    getCurrentUser(),
    authedFetch<ProductDetail>(`/products/${id}`).catch((err) => {
      if (err instanceof ApiError && err.status === 404) notFound();
      throw err;
    }),
  ]);
  const isAdmin = user.role === "admin";

  return (
    <>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-mono text-xs text-muted">{product.sku}</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">{product.name}</h1>
          {product.description ? <p className="mt-1 max-w-xl text-sm text-muted">{product.description}</p> : null}
        </div>
        {!product.active ? <span className="rounded-full bg-surface-2 px-3 py-1 text-xs text-muted">Dado de baja</span> : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Stock disponible">
          <span className={product.stock === 0 ? "text-red" : product.lowStock ? "text-amber" : ""}>{product.stock}</span>
          <span className="ml-2 align-middle">
            <StockBadge stock={product.stock} low={product.lowStock} />
          </span>
        </Stat>
        <Stat label="Precio">{formatMoney(product.priceCents)}</Stat>
        <Stat label="Stock mínimo">{product.lowStockThreshold}</Stat>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.15fr]">
        <div className="space-y-6">
          <Card>
            <CardHeader title="Mover stock" subtitle="Cada movimiento queda registrado con tu usuario" />
            <div className="p-5">
              <StockForm productId={product.id} stock={product.stock} />
            </div>
          </Card>
          {isAdmin ? (
            <Card>
              <CardHeader title="Editar producto" subtitle="Solo admin" />
              <div className="p-5">
                <EditProductForm product={product} />
              </div>
            </Card>
          ) : null}
        </div>

        <Card>
          <CardHeader title="Movimientos" subtitle="Los últimos 20 cambios de stock" />
          {product.movements.length ? (
            <ul className="divide-y divide-border">
              {product.movements.map((m) => (
                <li key={m.id} className="flex items-center justify-between gap-4 px-5 py-3 text-sm">
                  <div className="min-w-0">
                    <p className="font-medium">
                      {REASON_LABEL[m.reason]}
                      {m.orderId ? (
                        <Link href={`/pedidos/${m.orderId}`} className="ml-1.5 font-normal text-brand hover:underline">
                          pedido #{m.orderId}
                        </Link>
                      ) : null}
                    </p>
                    <p className="truncate text-xs text-muted">
                      {formatDateTime(m.createdAt)}
                      {m.userName ? ` · ${m.userName}` : ""}
                      {m.note ? ` · ${m.note}` : ""}
                    </p>
                  </div>
                  <span className={`shrink-0 font-semibold ${m.delta > 0 ? "text-green" : "text-red"}`}>
                    {m.delta > 0 ? `+${m.delta}` : m.delta}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title="Sin movimientos" />
          )}
        </Card>
      </div>
    </>
  );
}

function Stat({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <Card className="p-5">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-2 text-2xl font-semibold tracking-tight">{children}</p>
    </Card>
  );
}
