"use server";

import { refresh } from "next/cache";
import { redirect, unstable_rethrow } from "next/navigation";
import { ApiError, apiFetch } from "@/lib/api";
import { parseMoneyToCents } from "@/lib/format";
import { authedFetch, endSession, getCurrentUser, startSession } from "@/lib/session";
import type { ActionState, Order, OrderStatus, ProductDetail, User } from "@/lib/types";

/**
 * Cada Server Action es un endpoint POST público: todas vuelven a leer la sesión
 * (authedFetch / getCurrentUser) y la API además valida el token y el rol.
 */

function toState(err: unknown): ActionState {
  unstable_rethrow(err); // deja pasar redirect() y demás control de flujo de Next
  if (err instanceof ApiError) {
    if (err.status === 403) return { error: "Tu usuario no tiene permisos para esta acción." };
    return { error: err.message };
  }
  console.error(err);
  return { error: "Algo salió mal. Probá de nuevo." };
}

const text = (fd: FormData, key: string) => String(fd.get(key) ?? "").trim();

function int(fd: FormData, key: string): number | null {
  const raw = text(fd, key);
  if (!/^-?\d+$/.test(raw)) return null;
  return Number(raw);
}

/** Solo rutas internas: evita redirecciones abiertas a otros sitios. */
function safeNext(value: string) {
  return value.startsWith("/") && !value.startsWith("//") ? value : "/";
}

// ---------- Sesión ----------

export async function login(_: ActionState, fd: FormData): Promise<ActionState> {
  const email = text(fd, "email");
  const password = String(fd.get("password") ?? "");
  if (!email || !password) return { error: "Completá email y contraseña." };

  try {
    const { token } = await apiFetch<{ token: string; user: User }>("/auth/login", {
      method: "POST",
      body: { email, password },
    });
    await startSession(token);
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) return { error: "Email o contraseña incorrectos." };
    if (err instanceof ApiError && err.status === 400) return { error: "Revisá el formato del email." };
    return toState(err);
  }
  redirect(safeNext(text(fd, "next")));
}

export async function logout() {
  await endSession();
  redirect("/login");
}

// ---------- Productos ----------

export async function createProduct(_: ActionState, fd: FormData): Promise<ActionState> {
  const user = await getCurrentUser();
  if (user.role !== "admin") return { error: "Solo un admin puede crear productos." };

  const priceCents = parseMoneyToCents(text(fd, "price"));
  const stock = int(fd, "stock") ?? 0;
  const lowStockThreshold = int(fd, "lowStockThreshold") ?? 5;
  if (!text(fd, "sku") || !text(fd, "name")) return { error: "SKU y nombre son obligatorios." };
  if (!/^[A-Za-z0-9-_]+$/.test(text(fd, "sku"))) return { error: "El SKU solo puede tener letras, números, - y _." };
  if (priceCents === null) return { error: "El precio no es válido. Ejemplo: 6500 o 6.500,50" };
  if (stock < 0 || lowStockThreshold < 0) return { error: "Stock y mínimo no pueden ser negativos." };

  let id: number;
  try {
    const product = await authedFetch<ProductDetail>("/products", {
      method: "POST",
      body: {
        sku: text(fd, "sku"),
        name: text(fd, "name"),
        description: text(fd, "description"),
        priceCents,
        stock,
        lowStockThreshold,
      },
    });
    id = product.id;
  } catch (err) {
    return toState(err);
  }
  redirect(`/productos/${id}`);
}

export async function updateProduct(id: number, _: ActionState, fd: FormData): Promise<ActionState> {
  const priceCents = parseMoneyToCents(text(fd, "price"));
  const lowStockThreshold = int(fd, "lowStockThreshold");
  if (!text(fd, "name")) return { error: "El nombre es obligatorio." };
  if (priceCents === null) return { error: "El precio no es válido." };
  if (lowStockThreshold === null || lowStockThreshold < 0) return { error: "El mínimo de stock no es válido." };

  try {
    await authedFetch(`/products/${id}`, {
      method: "PATCH",
      body: {
        name: text(fd, "name"),
        description: text(fd, "description"),
        priceCents,
        lowStockThreshold,
        active: fd.get("active") === "on",
      },
    });
  } catch (err) {
    return toState(err);
  }
  refresh();
  return { ok: true };
}

export async function adjustStock(id: number, _: ActionState, fd: FormData): Promise<ActionState> {
  const amount = int(fd, "amount");
  const direction = fd.get("direction") === "out" ? -1 : 1;
  const reason = direction === 1 ? text(fd, "reason") || "restock" : "adjustment";
  if (amount === null || amount <= 0) return { error: "Ingresá una cantidad mayor a 0." };

  try {
    await authedFetch(`/products/${id}/stock`, {
      method: "POST",
      body: { delta: amount * direction, reason, note: text(fd, "note") || undefined },
    });
  } catch (err) {
    return toState(err);
  }
  refresh();
  return { ok: true };
}

// ---------- Pedidos ----------

export async function createOrder(_: ActionState, fd: FormData): Promise<ActionState> {
  let items: { productId: number; quantity: number }[];
  try {
    items = JSON.parse(String(fd.get("items") ?? "[]"));
  } catch {
    return { error: "No se pudieron leer los productos del pedido." };
  }
  items = items.filter((i) => Number.isInteger(i.productId) && Number.isInteger(i.quantity) && i.quantity > 0);
  if (!text(fd, "customerName")) return { error: "Ingresá el nombre del cliente." };
  if (!items.length) return { error: "Agregá al menos un producto." };

  let id: number;
  try {
    const order = await authedFetch<Order>("/orders", {
      method: "POST",
      body: {
        customerName: text(fd, "customerName"),
        customerEmail: text(fd, "customerEmail") || undefined,
        notes: text(fd, "notes") || undefined,
        items,
      },
    });
    id = order.id;
  } catch (err) {
    if (err instanceof ApiError && err.status === 409) {
      const details = err.details as { items?: ActionState["shortages"] } | undefined;
      return { error: "No hay stock suficiente para algunos productos.", shortages: details?.items ?? [] };
    }
    return toState(err);
  }
  redirect(`/pedidos/${id}?creado=1`);
}

export async function changeOrderStatus(id: number, status: OrderStatus): Promise<ActionState> {
  try {
    await authedFetch(`/orders/${id}/status`, { method: "PATCH", body: { status } });
  } catch (err) {
    return toState(err);
  }
  refresh();
  return { ok: true };
}
