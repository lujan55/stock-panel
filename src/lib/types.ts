// Tipos de las respuestas de Stock API (https://github.com/lujan55/stock-api).

export type Role = "admin" | "staff";
export type OrderStatus = "pending" | "paid" | "shipped" | "cancelled";

export interface User {
  id: number;
  email: string;
  name: string;
  role: Role;
}

export interface Product {
  id: number;
  sku: string;
  name: string;
  description: string;
  priceCents: number;
  stock: number;
  lowStockThreshold: number;
  lowStock: boolean;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface StockMovement {
  id: number;
  delta: number;
  reason: "initial" | "order" | "cancellation" | "restock" | "adjustment";
  orderId: number | null;
  note: string;
  createdAt: string;
  userName: string | null;
}

export interface ProductDetail extends Product {
  movements: StockMovement[];
}

export interface OrderItem {
  productId: number;
  sku: string;
  name: string;
  quantity: number;
  unitPriceCents: number;
  subtotalCents: number;
}

export interface OrderSummary {
  id: number;
  customerName: string;
  customerEmail: string | null;
  status: OrderStatus;
  totalCents: number;
  notes: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  itemCount: number;
}

export interface Order extends Omit<OrderSummary, "itemCount"> {
  items: OrderItem[];
}

export interface Page<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

export interface SalesSummary {
  from: string;
  to: string;
  orders: number;
  revenueCents: number;
  averageOrderCents: number;
  byStatus: Partial<Record<OrderStatus, number>>;
  topProducts: { productId: number; sku: string; name: string; units: number; revenueCents: number }[];
  daily: { day: string; orders: number; revenueCents: number }[];
}

/** Lo que devuelven las Server Actions a los formularios. */
export interface ActionState {
  ok?: boolean;
  error?: string;
  /** Faltantes de stock al crear un pedido (409 de la API). */
  shortages?: { productId: number; name: string; requested: number; available: number }[];
}
