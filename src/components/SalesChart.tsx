import { fillDays, niceMax } from "@/lib/chart";
import { formatDay, formatMoney } from "@/lib/format";
import type { SalesSummary } from "@/lib/types";

const W = 720;
const H = 220;
const PAD = { top: 12, right: 8, bottom: 26, left: 64 };

/** Gráfico de barras en SVG puro: ingresos por día. Sin librerías. */
export function SalesChart({ summary }: { summary: SalesSummary }) {
  const days = fillDays(summary.daily, summary.from, summary.to);
  const max = niceMax(Math.max(...days.map((d) => d.revenueCents)));
  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;
  const slot = innerW / days.length;
  const barW = Math.max(2, slot * 0.62);
  const y = (cents: number) => PAD.top + innerH - (cents / max) * innerH;
  const ticks = [0, 0.5, 1].map((f) => f * max);
  const labelEvery = Math.ceil(days.length / 6);

  return (
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-labelledby="sales-chart-title">
        <title id="sales-chart-title">
          Ingresos por día entre {formatDay(summary.from)} y {formatDay(summary.to)}
        </title>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} stroke="var(--border)" strokeDasharray={t ? "3 4" : undefined} />
            <text x={PAD.left - 10} y={y(t)} dy="0.32em" textAnchor="end" fontSize="11" fill="var(--muted-2)">
              {formatMoney(t).replace(/,00$/, "")}
            </text>
          </g>
        ))}
        {days.map((d, i) => {
          const x = PAD.left + i * slot + (slot - barW) / 2;
          const h = Math.max(d.revenueCents ? 2 : 0, PAD.top + innerH - y(d.revenueCents));
          return (
            <g key={d.day}>
              <rect x={x} y={PAD.top + innerH - h} width={barW} height={h} rx={Math.min(3, barW / 2)} fill="var(--brand)" opacity={d.revenueCents ? 0.9 : 0}>
                <title>
                  {formatDay(d.day)}: {formatMoney(d.revenueCents)} · {d.orders} {d.orders === 1 ? "pedido" : "pedidos"}
                </title>
              </rect>
              {i % labelEvery === 0 || i === days.length - 1 ? (
                <text x={x + barW / 2} y={H - 6} textAnchor="middle" fontSize="11" fill="var(--muted-2)">
                  {formatDay(d.day)}
                </text>
              ) : null}
            </g>
          );
        })}
      </svg>
    </figure>
  );
}
