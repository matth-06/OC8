import type { Metadata } from "next";
import { safeRedirect } from "@/lib/auth";
import RegisterForm from "./RegisterForm";
import "/app/components/auth-form.css";

export const metadata: Metadata = {
  title: "Inscription | Kasa",
};

type Props = { searchParams: Promise<{ redirect?: string }> };

export default async function InscriptionPage({ searchParams }: Props) {
  const { redirect } = await searchParams;

  return (
    <div className="auth is-register">
      <div className="auth-card">
        <div className="auth-header is-wide">
          <h1 className="auth-title">Rejoignez la communauté Kasa</h1>
          <p className="auth-intro">
            Créez votre compte et commencez à voyager autrement : réservez des logements uniques,
            découvrez de nouvelles destinations et partagez vos propres lieux avec d’autres
            voyageurs.
          </p>
        </div>

        <RegisterForm redirectTo={safeRedirect(redirect)} />
      </div>
    </div>
  );
}