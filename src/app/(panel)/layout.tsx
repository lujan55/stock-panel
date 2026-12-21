import Link from "next/link";
import { Suspense } from "react";
import { logout } from "@/app/actions";
import { NavLinks, NavLinksFallback } from "@/components/NavLinks";
import { Skeleton } from "@/components/ui";
import { getCurrentUser } from "@/lib/session";

export default function PanelLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="sticky top-0 z-20 flex flex-col bg-sidebar text-white lg:h-screen">
        <div className="flex items-center justify-between gap-4 px-5 py-4 lg:py-6">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                <path d="M21 8 12 3 3 8v8l9 5 9-5V8Z" strokeLinejoin="round" />
                <path d="m3 8 9 5 9-5M12 13v8" strokeLinejoin="round" />
              </svg>
            </span>
            <span className="text-[15px] font-semibold">Stock Panel</span>
          </Link>
          <div className="lg:hidden">
            <Suspense fallback={null}>
              <UserMenu compact />
            </Suspense>
          </div>
        </div>
        <Suspense fallback={<NavLinksFallback />}>
          <NavLinks />
        </Suspense>
        <div className="mt-auto hidden border-t border-white/10 p-4 lg:block">
          <Suspense fallback={<Skeleton className="h-10 w-full bg-white/10" />}>
            <UserMenu />
          </Suspense>
        </div>
      </aside>

      <main className="min-w-0 px-5 py-8 sm:px-8 lg:px-10">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}

/** Lee la sesión, por eso vive dentro de un Suspense: el resto del layout no espera. */
async function UserMenu({ compact = false }: { compact?: boolean }) {
  const user = await getCurrentUser();
  const role = user.role === "admin" ? "Admin" : "Vendedor";
  return (
    <div className="flex items-center gap-3">
      {!compact ? (
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/10 text-sm font-semibold">
          {user.name.charAt(0)}
        </span>
      ) : null}
      <div className={compact ? "text-right" : "min-w-0 flex-1"}>
        <p className="truncate text-sm font-medium">{user.name}</p>
        <p className="text-xs text-white/55">{role}</p>
      </div>
      <form action={logout}>
        <button
          type="submit"
          title="Cerrar sesión"
          aria-label="Cerrar sesión"
          className="grid h-8 w-8 place-items-center rounded-md text-white/60 transition-colors hover:bg-white/10 hover:text-white"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <path d="M15 17l5-5-5-5M20 12H9M12 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </form>
    </div>
  );
}
