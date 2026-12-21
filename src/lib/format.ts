import type { OrderStatus, StockMovement } from "./types";

const money = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS" });
const dateTime = new Intl.DateTimeFormat("es-AR", {
  day: "2-digit",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "America/Argentina/Buenos_Aires",
});
const shortDay = new Intl.DateTimeFormat("es-AR", { day: "numeric", month: "short", timeZone: "UTC" });

/** La API maneja montos en centavos (enteros). */
export const formatMoney = (cents: number) => money.format(cents / 100);

export const formatDateTime = (iso: string) => dateTime.format(new Date(iso));

/** "2026-12-21" → "21 dic" (la fecha ya es un día, no un instante: se interpreta en UTC). */
export const formatDay = (day: string) => shortDay.format(new Date(`${day}T00:00:00Z`));

/**
 * Convierte lo que escribe una persona ("1.234,50", "1234.5", "$ 990") a centavos.
 * Devuelve null si no es un monto válido.
 */
export function parseMoneyToCents(input: string): number | null {
  let s = input.replace(/[$\s]/g, "");
  if (!s) return null;
  const lastComma = s.lastIndexOf(",");
  const lastDot = s.lastIndexOf(".");
  if (lastComma > lastDot) {
    // Formato argentino: el punto separa miles y la coma, decimales.
    s = s.replace(/\./g, "").replace(",", ".");
  } else if (lastDot > lastComma && lastComma !== -1) {
    // "1,234.50"
    s = s.replace(/,/g, "");
  } else if (lastDot !== -1 && /^\d{1,3}(\.\d{3})+$/.test(s)) {
    // "12.500" sin decimales: el punto es de miles
    s = s.replace(/\./g, "");
  }
  if (!/^\d+(\.\d{1,2})?$/.test(s)) return null;
  return Math.round(Number(s) * 100);
}

export const STATUS_LABEL: Record<OrderStatus, string> = {
  pending: "Pendiente",
  paid: "Pagado",
  shipped: "Enviado",
  cancelled: "Cancelado",
};

/** Texto del botón para pasar a cada estado. */
export const STATUS_ACTION: Record<OrderStatus, string> = {
  pending: "Marcar pendiente",
  paid: "Marcar como pagado",
  shipped: "Marcar como enviado",
  cancelled: "Cancelar pedido",
};

export const REASON_LABEL: Record<StockMovement["reason"], string> = {
  initial: "Stock inicial",
  order: "Pedido",
  cancellation: "Cancelación",
  restock: "Reposición",
  adjustment: "Ajuste",
};

/** Misma máquina de estados que la API: la UI solo ofrece transiciones válidas. */
export const TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pending: ["paid", "cancelled"],
  paid: ["shipped", "cancelled"],
  shipped: [],
  cancelled: [],
};
