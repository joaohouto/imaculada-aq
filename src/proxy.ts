import { NextResponse, type NextRequest } from "next/server";

const SESSION_COOKIE_NAME = "imaculada_session";
const PUBLIC_PANEL_PATHS = new Set([
  "/painel/entrar",
  "/painel/nao-autorizado",
  "/painel/proibido",
]);

/**
 * Redireciona visitantes sem cookie de sessão antes de renderizar o painel.
 * Não substitui a checagem real de sessão, status e can() no servidor (docs/04).
 */
export function proxy(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl;

  if (PUBLIC_PANEL_PATHS.has(pathname)) {
    return NextResponse.next();
  }

  const hasSessionCookie = request.cookies.has(SESSION_COOKIE_NAME);
  if (!hasSessionCookie) {
    const loginUrl = new URL("/painel/entrar", request.url);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/painel/:path*"],
};
