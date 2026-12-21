import { NextResponse, type NextRequest } from "next/server";

/**
 * Chequeo optimista: sin cookie de sesión no tiene sentido renderizar el panel, así que
 * redirige al login antes de llegar a la página. La verificación real la hace cada página
 * y Server Action (requireSession) y, por último, la API con el JWT.
 */
export function proxy(request: NextRequest) {
  if (!request.cookies.has("stock_session")) {
    const login = new URL("/login", request.url);
    const next = request.nextUrl.pathname + request.nextUrl.search;
    if (next !== "/") login.searchParams.set("next", next);
    return NextResponse.redirect(login);
  }
  return NextResponse.next();
}

export const config = {
  // Todo menos el login, la API interna y los archivos estáticos.
  matcher: ["/((?!login|api|_next/static|_next/image|favicon.ico).*)"],
};
