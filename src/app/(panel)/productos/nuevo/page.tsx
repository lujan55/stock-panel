import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Card, LoadingCard, PageHeader } from "@/components/ui";
import { getCurrentUser } from "@/lib/session";
import { NewProductForm } from "./NewProductForm";

export const metadata: Metadata = { title: "Nuevo producto" };

export default function NewProductPage() {
  return (
    <>
      <Link href="/productos" className="text-sm text-muted hover:text-text">
        ← Productos
      </Link>
      <div className="mt-3">
        <PageHeader title="Nuevo producto" subtitle="El stock inicial queda registrado como primer movimiento." />
      </div>
      <Suspense fallback={<LoadingCard rows={4} />}>
        <AdminOnly />
      </Suspense>
    </>
  );
}

async function AdminOnly() {
  const user = await getCurrentUser();
  if (user.role !== "admin") {
    return (
      <Card className="p-6 text-sm text-muted">
        Solo un admin puede crear productos. Ingresá con <strong className="text-text">admin@demo.com</strong> para probarlo.
      </Card>
    );
  }
  return (
    <Card className="max-w-2xl p-6">
      <NewProductForm />
    </Card>
  );
}
