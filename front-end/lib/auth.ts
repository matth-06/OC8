// =====================================================
// Kasa – Session utilisateur
// Stockée dans le navigateur (localStorage) + jeton copié dans un cookie
// pour que proxy.ts puisse protéger les pages privées côté serveur.
// =====================================================
import type { AuthResponse } from "./api";
import { isTokenExpired, TOKEN_COOKIE, tokenExpiry } from "./token";

export type Session = AuthResponse; // { token, user }

const STORAGE_KEY = "kasa_session";
const SESSION_EVENT = "kasa-session-change";

/** Prévient les composants (header, favoris…) que la session a changé */
function notifySessionChange() {
  window.dispatchEvent(new Event(SESSION_EVENT));
}

/**
 * Appelle `callback` à chaque connexion / déconnexion,
 * y compris depuis un autre onglet. Renvoie la fonction pour se désabonner.
 */
export function onSessionChange(callback: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) callback();
  };
  window.addEventListener(SESSION_EVENT, callback);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(SESSION_EVENT, callback);
    window.removeEventListener("storage", onStorage);
  };
}

// ===== COOKIE (lu par proxy.ts côté serveur) =====

const DEFAULT_MAX_AGE = 60 * 60 * 24 * 7; // 7 jours si le jeton n'indique pas d'expiration

function hasTokenCookie() {
  return document.cookie.split("; ").some((c) => c.startsWith(`${TOKEN_COOKIE}=`));
}

function writeTokenCookie(token: string) {
  const exp = tokenExpiry(token);
  const maxAge = exp ? Math.max(0, Math.floor(exp - Date.now() / 1000)) : DEFAULT_MAX_AGE;
  const secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${TOKEN_COOKIE}=${encodeURIComponent(token)}; Path=/; Max-Age=${maxAge}; SameSite=Lax${secure}`;
}

function deleteTokenCookie() {
  document.cookie = `${TOKEN_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax`;
}

// ===== SESSION =====

/** Renvoie la session de l'utilisateur connecté, ou null */
export function getSession(): Session | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);

    // Pas de session mais un vieux cookie → on le supprime (sinon le proxy croirait l'utilisateur connecté)
    if (!raw) {
      if (hasTokenCookie()) deleteTokenCookie();
      return null;
    }

    const session = JSON.parse(raw) as Session;

    // Jeton expiré → déconnexion propre
    if (isTokenExpired(session.token)) {
      localStorage.removeItem(STORAGE_KEY);
      deleteTokenCookie();
      return null;
    }

    // Session ouverte avant l'ajout du cookie → on le recrée
    if (!hasTokenCookie()) writeTokenCookie(session.token);

    return session;
  } catch {
    return null;
  }
}

/** À appeler après un login / register réussi */
export function saveSession(session: Session) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  writeTokenCookie(session.token);
  notifySessionChange();
}

/** Déconnexion */
export function clearSession() {
  localStorage.removeItem(STORAGE_KEY);
  deleteTokenCookie();
  notifySessionChange();
}

/** Lien vers la connexion qui ramène ensuite sur la page actuelle */
export function loginUrl() {
  if (typeof window === "undefined") return "/login";
  return `/login?redirect=${encodeURIComponent(window.location.pathname + window.location.search)}`;
}

/** N'accepte que des chemins internes au site (évite les redirections vers un autre site) */
export function safeRedirect(path: string | undefined | null) {
  return path && path.startsWith("/") && !path.startsWith("//") ? path : "/";
}