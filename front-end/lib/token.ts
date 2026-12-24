// =====================================================
// Kasa – Jeton de connexion (utilisable côté serveur ET navigateur)
// =====================================================

/** Nom du cookie qui contient le jeton : lu par proxy.ts pour protéger les pages privées */
export const TOKEN_COOKIE = "kasa_token";

/** Lit la date d'expiration (en secondes) écrite dans le jeton JWT, ou null */
export function tokenExpiry(token: string): number | null {
  try {
    const payload = token.split(".")[1];
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const json = JSON.parse(atob(base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=")));
    return typeof json.exp === "number" ? json.exp : null;
  } catch {
    return null;
  }
}

/**
 * Le jeton est-il expiré ?
 * ⚠️ On lit seulement la date : la signature n'est vérifiée que par l'API (elle seule a le secret).
 */
export function isTokenExpired(token: string): boolean {
  const exp = tokenExpiry(token);
  return exp !== null && exp * 1000 <= Date.now();
}
