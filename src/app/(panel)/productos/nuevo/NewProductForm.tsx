"use client";

import { useActionState } from "react";
import { createProduct } from "@/app/actions";
import { SubmitButton } from "@/components/SubmitButton";
import { useKeepFormSubmit } from "@/components/useKeepFormSubmit";
import { ErrorNote, Field } from "@/components/ui";

export function NewProductForm() {
  const [state, action, pending] = useActionState(createProduct, {});
  const onSubmit = useKeepFormSubmit(action);
  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-[1fr_2fr]">
        <Field label="SKU" hint="Código único. Letras, números y guiones.">
          <input name="sku" required maxLength={40} pattern="[A-Za-z0-9\-_]+" className="field font-mono uppercase" placeholder="CAF-500" />
        </Field>
        <Field label="Nombre">
          <input name="name" required maxLength={120} className="field" placeholder="Café en grano 500 g" />
        </Field>
      </div>
      <Field label="Descripción" hint="Opcional.">
        <textarea name="description" rows={3} maxLength={1000} className="field resize-y" />
      </Field>
      <div className="grid gap-5 sm:grid-cols-3">
        <Field label="Precio" hint="Ej: 6500 o 6.500,50">
          <div className="relative">
            <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-muted">$</span>
            <input name="price" required inputMode="decimal" className="field pl-7" placeholder="0" />
          </div>
        </Field>
        <Field label="Stock inicial">
          <input name="stock" type="number" min={0} step={1} defaultValue={0} className="field" />
        </Field>
        <Field label="Stock mínimo" hint="Debajo de esto, avisa para reponer.">
          <input name="lowStockThreshold" type="number" min={0} step={1} defaultValue={5} className="field" />
        </Field>
      </div>
      <ErrorNote message={state.error} />
      <SubmitButton pending={pending} pendingText="Creando…">Crear producto</SubmitButton>
    </form>
  );
}
