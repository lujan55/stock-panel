import type { Metadata } from "next";
import { Suspense } from "react";
import { ApiStatus } from "./ApiStatus";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Ingresar" };

const FEATURES = [
  "Pedidos que descuentan stock en una transacción",
  "Avisos de stock bajo y kardex de movimientos",
  "Roles: admin gestiona, vendedor toma pedidos",
  "Reporte de ventas de los últimos 30 días",
];

export default function LoginPage() {
  return (
    <main className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      <section className="relative hidden overflow-hidden bg-sidebar p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-32 -left-32 h-[480px] w-[480px] rounded-full bg-brand/40 blur-[120px]"
        />
        <Brand />
        <div className="relative max-w-md">
          <h1 className="text-4xl leading-tight font-semibold tracking-tight">
            Stock y pedidos de tu negocio, en un solo lugar.
          </h1>
          <ul className="mt-8 space-y-3 text-[15px] text-white/75">
            {FEATURES.map((f) => (
              <li key={f} className="flex gap-3">
                <CheckIcon />
                {f}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-sm text-white/50">
          Proyecto de portfolio de{" "}
          <a href="https://portfolio-lujan-moyano.vercel.app" className="text-white/80 underline-offset-4 hover:underline">
            Lujan Moyano
          </a>{" "}
          · Next.js + Stock API (Fastify y PostgreSQL)
        </p>
      </section>

      <section className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="lg:hidden">
            <Brand dark />
          </div>
          <h2 className="mt-8 text-2xl font-semibold tracking-tight lg:mt-0">Ingresar</h2>
          <p className="mt-1 text-sm text-muted">Usá una de las cuentas demo o tus datos.</p>
          <div className="mt-6">
            <Suspense>
              <LoginForm />
            </Suspense>
          </div>
          <div className="mt-8">
            <ApiStatus />
          </div>
        </div>
      </section>
    </main>
  );
}

function Brand({ dark = false }: { dark?: boolean }) {
  return (
    <div className={`relative flex items-center gap-2.5 ${dark ? "text-text" : "text-white"}`}>
      <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand text-white">
        <BoxIcon />
      </span>
      <span className="text-[15px] font-semibold">Stock Panel</span>
    </div>
  );
}

function BoxIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M21 8 12 3 3 8v8l9 5 9-5V8Z" strokeLinejoin="round" />
      <path d="m3 8 9 5 9-5M12 13v8" strokeLinejoin="round" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg className="mt-0.5 shrink-0 text-brand" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#8aa2ff" strokeWidth="2.2" aria-hidden>
      <path d="m5 12 5 5 9-10" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
