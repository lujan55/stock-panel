"use client";

import { useActionState } from "react";
import { changeOrderStatus } from "@/app/actions";
import { SubmitButton } from "@/components/SubmitButton";
import { ErrorNote } from "@/components/ui";
import { STATUS_ACTION, TRANSITIONS } from "@/lib/format";
import type { OrderStatus } from "@/lib/types";

/** Solo muestra las transiciones válidas desde el estado actual (la API igual las valida). */
export function StatusActions({ orderId, status }: { orderId: number; status: OrderStatus }) {
  const next = TRANSITIONS[status];
  if (!next.length) {
    return <p className="text-sm text-muted">{status === "shipped" ? "Pedido entregado." : "Pedido cerrado."}</p>;
  }
  return (
    <div className="flex flex-col items-end gap-2">
      <div className="flex flex-wrap gap-2">
        {next.map((s) => (
          <StatusButton key={s} orderId={orderId} to={s} />
        ))}
      </div>
    </div>
  );
}

function StatusButton({ orderId, to }: { orderId: number; to: OrderStatus }) {
  const [state, action] = useActionState(changeOrderStatus.bind(null, orderId, to), {});
  const isCancel = to === "cancelled";
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (isCancel && !confirm("¿Cancelar el pedido? El stock vuelve a quedar disponible.")) e.preventDefault();
      }}
      className="flex flex-col items-end gap-2"
    >
      <SubmitButton variant={isCancel ? "danger" : "primary"} pendingText="Actualizando…">
        {STATUS_ACTION[to]}
      </SubmitButton>
      <ErrorNote message={state.error} />
    </form>
  );
}
