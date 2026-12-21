/** Completa con ceros los días sin ventas para que el gráfico muestre una serie continua. */
export function fillDays(
  daily: { day: string; orders: number; revenueCents: number }[],
  from: string,
  to: string,
): { day: string; orders: number; revenueCents: number }[] {
  const byDay = new Map(daily.map((d) => [d.day, d]));
  const out = [];
  for (let t = Date.parse(`${from}T00:00:00Z`); t <= Date.parse(`${to}T00:00:00Z`); t += 86_400_000) {
    const day = new Date(t).toISOString().slice(0, 10);
    out.push(byDay.get(day) ?? { day, orders: 0, revenueCents: 0 });
  }
  return out;
}

/** Máximo "redondo" para el eje Y (1, 2, 2.5 o 5 por una potencia de 10). */
export function niceMax(value: number): number {
  if (value <= 0) return 1;
  const exp = 10 ** Math.floor(Math.log10(value));
  for (const step of [1, 2, 2.5, 5, 10]) {
    if (value <= step * exp) return step * exp;
  }
  return 10 * exp;
}
