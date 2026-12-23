import type { Metadata } from "next";
import { safeRedirect } from "@/lib/auth";
import LoginForm from "./LoginForm";
import "/app/components/auth-form.css";

export const metadata: Metadata = {
  title: "Connexion | Kasa",
};

type Props = { searchParams: Promise<{ redirect?: string }> };

export default async function ConnexionPage({ searchParams }: Props) {
  const { redirect } = await searchParams;

  return (
    <div className="auth">
      <div className="auth-card">
        <div className="auth-header">
          <h1 className="auth-title">Heureux de vous revoir</h1>
          <p className="auth-intro">
            Connectez-vous pour retrouver vos réservations, vos annonces et tout ce qui rend vos
            séjours uniques.
          </p>
        </div>

        {/* Après la connexion : retour à la page d'origine (ex : un logement mis en favori) */}
        <LoginForm redirectTo={safeRedirect(redirect)} />
      </div>
    </div>
  );
}