"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Resumen", icon: "M3 13h8V3H3v10Zm0 8h8v-6H3v6Zm10 0h8V11h-8v10Zm0-18v6h8V3h-8Z" },
  { href: "/productos", label: "Productos", icon: "M21 8 12 3 3 8v8l9 5 9-5V8ZM3 8l9 5 9-5M12 13v8" },
  { href: "/pedidos", label: "Pedidos", icon: "M9 5h10M9 12h10M9 19h10M4 5h.01M4 12h.01M4 19h.01" },
] as const;

export function NavLinks() {
  return <NavLinksView pathname={usePathname()} />;
}

/** Sin estado activo: es lo que se ve mientras la ruta actual todavía no se conoce (prerender). */
export function NavLinksFallback() {
  return <NavLinksView pathname={null} />;
}

function NavLinksView({ pathname }: { pathname: string | null }) {
  const isActive = (href: string) => pathname !== null && (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <nav aria-label="Secciones" className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:pb-0">
      {LINKS.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          aria-current={isActive(l.href) ? "page" : undefined}
          className={`flex shrink-0 items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
            isActive(l.href) ? "bg-white/10 font-medium text-white" : "text-white/60 hover:bg-white/5 hover:text-white"
          }`}
        >
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
            <path d={l.icon} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {l.label}
        </Link>
      ))}
      <Link
        href="/pedidos/nuevo"
        className="ml-auto flex shrink-0 items-center gap-2 rounded-lg bg-brand px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-brand-strong lg:mt-4 lg:ml-0 lg:justify-center"
      >
        <span aria-hidden>+</span> Nuevo pedido
      </Link>
    </nav>
  );
}
