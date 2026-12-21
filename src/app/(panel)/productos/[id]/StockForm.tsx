"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { adjustStock } from "@/app/actions";
import { SubmitButton } from "@/components/SubmitButton";
import { ErrorNote, Field } from "@/components/ui";

export function StockForm({ productId, stock }: { productId: number; stock: number }) {
  const [state, action] = useActionState(adjustStock.bind(null, productId), {});
  const [direction, setDirection] = useState<"in" | "out">("in");
  const formRef = useRef<HTMLFormElement>(null);

  // Después de un movimiento exitoso, limpia el formulario (la página ya muestra el stock nuevo).
  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={action} className="space-y-4">
      <div className="grid grid-cols-2 gap-1 rounded-lg bg-surface-2 p-1" role="radiogroup" aria-label="Tipo de movimiento">
        {(
          [
            ["in", "Ingreso"],
            ["out", "Salida / ajuste"],
          ] as const
        ).map(([value, label]) => (
          <label
            key={value}
            className={`cursor-pointer rounded-md px-3 py-1.5 text-center text-sm transition-colors ${
              direction === value ? "bg-surface font-medium shadow-sm" : "text-muted hover:text-text"
            }`}
          >
            <input
              type="radio"
              name="direction"
              value={value}
              checked={direction === value}
              onChange={() => setDirection(value)}
              className="sr-only"
            />
            {label}
          </label>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Cantidad" hint={direction === "out" ? `Disponible: ${stock}` : undefined}>
          <input
            name="amount"
            type="number"
            min={1}
            max={direction === "out" ? stock : undefined}
            step={1}
            required
            className="field"
          />
        </Field>
        {direction === "in" ? (
          <Field label="Motivo">
            <select name="reason" className="field" defaultValue="restock">
              <option value="restock">Reposición de proveedor</option>
              <option value="adjustment">Ajuste de inventario</option>
            </select>
          </Field>
        ) : null}
      </div>
      <Field label="Nota" hint="Opcional. Ej: rotura, conteo, remito 0001-123">
        <input name="note" maxLength={300} className="field" />
      </Field>
      <ErrorNote message={state.error} />
      {state.ok ? <p className="text-sm text-green" role="status">Stock actualizado.</p> : null}
      <SubmitButton pendingText="Registrando…">{direction === "in" ? "Sumar al stock" : "Descontar del stock"}</SubmitButton>
    </form>
  );
}
