"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { clearSession, getSession, onSessionChange, type Session } from "@/lib/auth";

export default function AuthButton() {
  const router = useRouter();
  const pathname = usePathname();
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);

  // Lit la session au chargement, puis à chaque connexion / déconnexion
  useEffect(() => {
    const update = () => setSession(getSession());
    update();
    setReady(true);
    return onSessionChange(update);
  }, []);

  // Tant qu'on ne sait pas si l'utilisateur est connecté, on réserve juste la place
  if (!ready) return <span className="header-auth is-placeholder" aria-hidden="true" />;

  // ===== CONNECTÉ → bouton de déconnexion =====
  if (session) {
    const handleLogout = () => {
      clearSession();
      router.refresh();
    };

    return (
      <button
        type="button"
        className="header-auth"
        onClick={handleLogout}
        title={`Connecté en tant que ${session.user.name}`}
        aria-label="Se déconnecter"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <path d="m16 17 5-5-5-5" />
          <path d="M21 12H9" />
        </svg>
        <span className="header-auth-label">Déconnexion</span>
      </button>
    );
  }

  // ===== NON CONNECTÉ → lien vers la connexion =====
  // Après la connexion, on revient sur la page actuelle
  const onAuthPage = pathname === "/login" || pathname === "/signup";
  const href = onAuthPage || pathname === "/" ? "/login" : `/login?redirect=${encodeURIComponent(pathname)}`;

  return (
    <Link href={href} className="header-auth" aria-label="Se connecter">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21a8 8 0 0 1 16 0" />
      </svg>
      <span className="header-auth-label">Connexion</span>
    </Link>
  );
}
