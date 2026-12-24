// =====================================================
// Kasa – Protection des pages (Next.js 16 : "proxy", anciennement "middleware")
// S'exécute sur le serveur AVANT l'affichage de chaque page.
// =====================================================
import { NextResponse, type NextRequest } from "next/server";
import { safeRedirect } from "@/lib/auth";
import { isTokenExpired, TOKEN_COOKIE } from "@/lib/token";

/** Pages réservées aux utilisateurs connectés (et toutes leurs sous-pages) */
const PRIVATE_ROUTES = ["/favoris", "/messages", "/ajouter-un-logement"];

/** Pages inutiles quand on est déjà connecté */
const AUTH_ROUTES = ["/login", "/signup"];

const matches = (pathname: string, routes: string[]) =>
  routes.some((route) => pathname === route || pathname.startsWith(`${route}/`));

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const token = request.cookies.get(TOKEN_COOKIE)?.value;
  const isLoggedIn = Boolean(token) && !isTokenExpired(token!);

  // Page privée sans connexion → page de connexion, puis retour ici
  if (matches(pathname, PRIVATE_ROUTES) && !isLoggedIn) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname + search);

    const response = NextResponse.redirect(loginUrl);
    if (token) response.cookies.delete(TOKEN_COOKIE); // jeton expiré → on nettoie
    return response;
  }

  // Déjà connecté → pas besoin de /login ou /signup
  if (matches(pathname, AUTH_ROUTES) && isLoggedIn) {
    const redirect = request.nextUrl.searchParams.get("redirect");
    return NextResponse.redirect(new URL(safeRedirect(redirect), request.url));
  }

  return NextResponse.next();
}

// Le proxy ne tourne pas pour les fichiers (images, CSS…) ni pour les appels relayés vers l'API
export const config = {
  matcher: ["/((?!api/|auth/|uploads/|_next/|image/|favicon.ico).*)"],
};
