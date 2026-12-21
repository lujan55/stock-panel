"use client";

import { useActionState } from "react";
import { updateProduct } from "@/app/actions";
import { SubmitButton } from "@/components/SubmitButton";
import { ErrorNote, Field } from "@/components/ui";
import type { Product } from "@/lib/types";

const priceInput = (cents: number) =>
  (cents / 100).toLocaleString("es-AR", { minimumFractionDigits: cents % 100 ? 2 : 0, maximumFractionDigits: 2 });

export function EditProductForm({ product }: { product: Product }) {
  const [state, action] = useActionState(updateProduct.bind(null, product.id), {});
  return (
    <form action={action} className="space-y-4">
      <Field label="Nombre">
        <input name="name" required maxLength={120} defaultValue={product.name} className="field" />
      </Field>
      <Field label="Descripción">
        <textarea name="description" rows={2} maxLength={1000} defaultValue={product.description} className="field resize-y" />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Precio" hint="Los pedidos ya hechos conservan su precio.">
          <div className="relative">
            <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-muted">$</span>
            <input name="price" required inputMode="decimal" defaultValue={priceInput(product.priceCents)} className="field pl-7" />
          </div>
        </Field>
        <Field label="Stock mínimo">
          <input name="lowStockThreshold" type="number" min={0} step={1} defaultValue={product.lowStockThreshold} className="field" />
        </Field>
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="active" defaultChecked={product.active} className="h-4 w-4 accent-brand" />
        Activo (si lo desmarcás, no se puede vender)
      </label>
      <ErrorNote message={state.error} />
      {state.ok ? <p className="text-sm text-green" role="status">Cambios guardados.</p> : null}
      <SubmitButton variant="secondary">Guardar cambios</SubmitButton>
    </form>
  );
}
