"use client";

import { useActionState, useId, useState } from "react";
import { createOrder } from "@/app/actions";
import { SubmitButton } from "@/components/SubmitButton";
import { useKeepFormSubmit } from "@/components/useKeepFormSubmit";
import { Card, CardHeader, ErrorNote, Field } from "@/components/ui";
import { formatMoney } from "@/lib/format";
import type { Product } from "@/lib/types";

interface Line {
  key: number;
  productId: number | "";
  quantity: number;
}

export function OrderForm({ products }: { products: Product[] }) {
  const [state, action, pending] = useActionState(createOrder, {});
  const onSubmit = useKeepFormSubmit(action);
  const [lines, setLines] = useState<Line[]>([{ key: 0, productId: "", quantity: 1 }]);
  const [nextKey, setNextKey] = useState(1);
  const baseId = useId();

  const byId = new Map(products.map((p) => [p.id, p]));
  const shortage = new Map((state.shortages ?? []).map((s) => [s.productId, s]));
  const chosen = lines.filter((l): l is Line & { productId: number } => l.productId !== "");
  const total = chosen.reduce((sum, l) => sum + (byId.get(l.productId)?.priceCents ?? 0) * l.quantity, 0);
  const payload = JSON.stringify(chosen.map((l) => ({ productId: l.productId, quantity: l.quantity })));

  const update = (key: number, patch: Partial<Line>) =>
    setLines((ls) => ls.map((l) => (l.key === key ? { ...l, ...patch } : l)));
  const addLine = () => {
    setLines((ls) => [...ls, { key: nextKey, productId: "", quantity: 1 }]);
    setNextKey((k) => k + 1);
  };
  const removeLine = (key: number) => setLines((ls) => (ls.length > 1 ? ls.filter((l) => l.key !== key) : ls));

  return (
    <form onSubmit={onSubmit} className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
      <input type="hidden" name="items" value={payload} />

      <Card>
        <CardHeader title="Productos" />
        <div className="space-y-3 p-5">
          {lines.map((line, i) => {
            const product = line.productId === "" ? undefined : byId.get(line.productId);
            const short = line.productId === "" ? undefined : shortage.get(line.productId);
            const over = product ? line.quantity > product.stock : false;
            // No ofrecer un producto que ya está en otra línea.
            const usedElsewhere = new Set(lines.filter((l) => l.key !== line.key).map((l) => l.productId));
            return (
              <div key={line.key} className={`rounded-lg border p-3 ${short || over ? "border-red/40 bg-red-soft/40" : "border-border"}`}>
                <div className="flex flex-wrap items-end gap-3">
                  <label className="min-w-48 flex-1">
                    <span className="mb-1 block text-xs text-muted">Producto {i + 1}</span>
                    <select
                      id={`${baseId}-p${line.key}`}
                      value={line.productId}
                      onChange={(e) => update(line.key, { productId: e.target.value ? Number(e.target.value) : "" })}
                      className="field"
                      required={i === 0}
                    >
                      <option value="">Elegí un producto…</option>
                      {products.map((p) => (
                        <option key={p.id} value={p.id} disabled={p.stock === 0 || usedElsewhere.has(p.id)}>
                          {p.name} — {formatMoney(p.priceCents)} ({p.stock === 0 ? "sin stock" : `${p.stock} disp.`})
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="w-24">
                    <span className="mb-1 block text-xs text-muted">Cantidad</span>
                    <input
                      type="number"
                      min={1}
                      step={1}
                      value={line.quantity}
                      onChange={(e) => update(line.key, { quantity: Math.max(1, Math.floor(Number(e.target.value) || 1)) })}
                      className="field"
                    />
                  </label>
                  <div className="w-28 pb-2 text-right text-sm font-medium">
                    {product ? formatMoney(product.priceCents * line.quantity) : "—"}
                  </div>
                  <button
                    type="button"
                    onClick={() => removeLine(line.key)}
                    disabled={lines.length === 1}
                    aria-label={`Quitar producto ${i + 1}`}
                    className="mb-1 grid h-8 w-8 place-items-center rounded-md text-muted hover:bg-surface-2 hover:text-red disabled:invisible"
                  >
                    ✕
                  </button>
                </div>
                {short ? (
                  <p className="mt-2 text-xs text-red">
                    Pediste {short.requested} y hay {short.available} disponibles (otro pedido pudo haberse llevado stock).
                  </p>
                ) : over && product ? (
                  <p className="mt-2 text-xs text-red">Solo hay {product.stock} disponibles.</p>
                ) : null}
              </div>
            );
          })}
          <button type="button" onClick={addLine} className="btn btn-secondary" disabled={lines.length >= products.length}>
            + Agregar producto
          </button>
        </div>
      </Card>

      <div className="space-y-6">
        <Card>
          <CardHeader title="Cliente" />
          <div className="space-y-4 p-5">
            <Field label="Nombre o razón social">
              <input name="customerName" required maxLength={120} className="field" placeholder="Bar La Esquina" />
            </Field>
            <Field label="Email" hint="Opcional.">
              <input name="customerEmail" type="email" className="field" placeholder="cliente@ejemplo.com" />
            </Field>
            <Field label="Notas" hint="Opcional. Ej: entregar por la tarde.">
              <textarea name="notes" rows={2} maxLength={500} className="field resize-y" />
            </Field>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-baseline justify-between">
            <span className="text-sm text-muted">Total</span>
            <span className="text-2xl font-semibold tracking-tight">{formatMoney(total)}</span>
          </div>
          <p className="mt-1 text-xs text-muted-2">
            El precio final lo confirma la API al guardar, con los precios vigentes en ese momento.
          </p>
          <div className="mt-4 space-y-3">
            <ErrorNote message={state.error} />
            <SubmitButton pending={pending} pendingText="Creando pedido…" className="w-full">
              Confirmar pedido
            </SubmitButton>
          </div>
        </Card>
      </div>
    </form>
  );
}
