import { API_URL } from "@/lib/api";

/**
 * El login lo consulta apenas carga: además de mostrar el estado, despierta la API
 * (el plan gratuito de Render la duerme tras 15 minutos sin uso).
 */
export async function GET() {
  const started = Date.now();
  try {
    const res = await fetch(`${API_URL}/health`, { cache: "no-store", signal: AbortSignal.timeout(90_000) });
    return Response.json({ ok: res.ok, ms: Date.now() - started }, { status: res.ok ? 200 : 503 });
  } catch {
    return Response.json({ ok: false, ms: Date.now() - started }, { status: 503 });
  }
}
