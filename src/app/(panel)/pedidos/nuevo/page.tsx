import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LoadingCard, PageHeader } from "@/components/ui";
import { authedFetch } from "@/lib/session";
import type { Page, Product } from "@/lib/types";
import { OrderForm } from "./OrderForm";

export const metadata: Metadata = { title: "Nuevo pedido" };

export default function NewOrderPage() {
  return (
    <>
      <Link href="/pedidos" className="text-sm text-muted hover:text-text">
        ← Pedidos
      </Link>
      <div className="mt-3">
        <PageHeader title="Nuevo pedido" subtitle="El stock se descuenta al confirmar. Si falta algo, no se descuenta nada." />
      </div>
      <Suspense fallback={<LoadingCard rows={5} />}>
        <Form />
      </Suspense>
    </>
  );
}

async function Form() {
  const products = await authedFetch<Page<Product>>("/products", { query: { limit: 100 } });
  return <OrderForm products={products.data} />;
}
