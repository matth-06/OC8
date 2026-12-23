// =====================================================
// Kasa – Session utilisateur (stockée dans le navigateur)
// =====================================================
import type { AuthResponse } from "./api";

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

/** Renvoie la session de l'utilisateur connecté, ou null */
export function getSession(): Session | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    return null;
  }
}

/** À appeler après un login / register réussi */
export function saveSession(session: Session) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  notifySessionChange();
}

/** Déconnexion */
export function clearSession() {
  localStorage.removeItem(STORAGE_KEY);
  notifySessionChange();
}

/** Lien vers la connexion qui ramène ensuite sur la page actuelle */
export function loginUrl() {
  if (typeof window === "undefined") return "/login";
  return `/login?redirect=${encodeURIComponent(window.location.pathname)}`;
}

/** N'accepte que des chemins internes au site (évite les redirections vers un autre site) */
export function safeRedirect(path: string | undefined | null) {
  return path && path.startsWith("/") && !path.startsWith("//") ? path : "/";
}