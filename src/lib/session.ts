import "server-only";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ApiError, apiFetch } from "./api";
import type { Role } from "./types";

const COOKIE = "stock_session";

export interface SessionUser {
  id: number;
  name: string;
  role: Role;
}

/**
 * Lee el payload del JWT sin verificar la firma. Alcanza para la interfaz (nombre, rol, vencimiento):
 * la API verifica el token en cada request, así que un token alterado igual sería rechazado.
 */
export function decodeToken(token: string): (SessionUser & { exp: number }) | null {
  try {
    const payload = JSON.parse(Buffer.from(token.split(".")[1] ?? "", "base64url").toString("utf8"));
    if (typeof payload.sub !== "number" || typeof payload.exp !== "number") return null;
    if (payload.role !== "admin" && payload.role !== "staff") return null;
    return { id: payload.sub, name: String(payload.name ?? ""), role: payload.role, exp: payload.exp };
  } catch {
    return null;
  }
}

async function readSession() {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const user = decodeToken(token);
  await io(); // la hora actual se lee en cada request, no se congela en el prerender
  if (!user || user.exp * 1000 <= Date.now()) return null;
  return { token, user };
}

/** Usuario actual, o redirección al login. Usar en cada página y en cada Server Action. */
export async function requireSession() {
  const session = await readSession();
  if (!session) redirect("/login");
  return session;
}

export async function getCurrentUser(): Promise<SessionUser> {
  const { user } = await requireSession();
  return { id: user.id, name: user.name, role: user.role };
}

/**
 * Llamada autenticada a la API. Si la API responde 401 (token vencido o revocado),
 * vuelve al login en lugar de mostrar un error.
 */
export async function authedFetch<T>(path: string, opts: Omit<Parameters<typeof apiFetch>[1], "token"> = {}) {
  const { token } = await requireSession();
  try {
    return await apiFetch<T>(path, { ...opts, token });
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) redirect("/login?expired=1");
    throw err;
  }
}

export async function startSession(token: string) {
  const user = decodeToken(token);
  if (!user) throw new Error("Token inválido");
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: new Date(user.exp * 1000),
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}
