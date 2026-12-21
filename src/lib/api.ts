import "server-only";

/** URL de Stock API. Por defecto, la demo pública en Render. */
export const API_URL = (process.env.STOCK_API_URL ?? "https://stock-api-485f.onrender.com").replace(/\/$/, "");

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public details?: unknown,
  ) {
    super(message);
  }
}

interface FetchOptions {
  method?: "GET" | "POST" | "PATCH";
  body?: unknown;
  token?: string;
  query?: Record<string, string | number | boolean | undefined>;
}

/**
 * Llamada a la API desde el servidor (nunca desde el navegador: el token no sale de la cookie httpOnly).
 * Siempre sin caché: stock y pedidos cambian todo el tiempo.
 */
export async function apiFetch<T>(path: string, opts: FetchOptions = {}): Promise<T> {
  const url = new URL(API_URL + path);
  for (const [k, v] of Object.entries(opts.query ?? {})) {
    if (v !== undefined && v !== "") url.searchParams.set(k, String(v));
  }

  let res: Response;
  try {
    res = await fetch(url, {
      method: opts.method ?? "GET",
      headers: {
        ...(opts.body !== undefined ? { "content-type": "application/json" } : {}),
        ...(opts.token ? { authorization: `Bearer ${opts.token}` } : {}),
      },
      body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
      cache: "no-store",
      // El plan gratuito de Render tarda hasta ~1 minuto en despertar.
      signal: AbortSignal.timeout(90_000),
    });
  } catch {
    throw new ApiError(503, "No se pudo conectar con la API. Probá de nuevo en unos segundos.");
  }

  if (res.status === 204) return undefined as T;
  const body = await res.json().catch(() => null);
  if (!res.ok) {
    throw new ApiError(res.status, body?.message ?? `Error ${res.status}`, body?.details);
  }
  return body as T;
}
