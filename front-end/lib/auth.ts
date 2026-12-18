// =====================================================
// Kasa – Session utilisateur (stockée dans le navigateur)
// =====================================================
import type { AuthResponse } from "./api";

export type Session = AuthResponse; // { token, user }

const STORAGE_KEY = "kasa_session";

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
}

/** Déconnexion */
export function clearSession() {
  localStorage.removeItem(STORAGE_KEY);
}
