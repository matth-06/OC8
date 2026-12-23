"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ApiError, register } from "@/lib/api";
import { saveSession } from "@/lib/auth";

export default function RegisterForm({ redirectTo }: { redirectTo: string }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const lastName = String(form.get("lastName")).trim();
    const firstName = String(form.get("firstName")).trim();
    const email = String(form.get("email")).trim();
    const password = String(form.get("password"));

    if (password.length < 6) {
      setError("Le mot de passe doit contenir au moins 6 caractères.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      // L'API attend un seul champ "name" : on assemble prénom + nom
      const session = await register({ name: `${firstName} ${lastName}`, email, password });
      saveSession(session); // connecté directement après l'inscription
      router.push(redirectTo);
      router.refresh();
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setError("Un compte existe déjà avec cette adresse email.");
      } else if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("Impossible de contacter le serveur. Réessayez plus tard.");
      }
      setLoading(false);
    }
  }

  const loginHref =
    redirectTo === "/" ? "/login" : `/login?redirect=${encodeURIComponent(redirectTo)}`;

  return (
    <>
      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="auth-field">
          <label htmlFor="lastName" className="auth-label">Nom</label>
          <input id="lastName" name="lastName" type="text" className="auth-input" autoComplete="family-name" required />
        </div>

        <div className="auth-field">
          <label htmlFor="firstName" className="auth-label">Prénom</label>
          <input id="firstName" name="firstName" type="text" className="auth-input" autoComplete="given-name" required />
        </div>

        <div className="auth-field">
          <label htmlFor="email" className="auth-label">Adresse email</label>
          <input id="email" name="email" type="email" className="auth-input" autoComplete="email" required />
        </div>

        <div className="auth-field">
          <label htmlFor="password" className="auth-label">Mot de passe</label>
          <input id="password" name="password" type="password" className="auth-input" autoComplete="new-password" minLength={6} required />
        </div>

        <label className="auth-checkbox">
          <input type="checkbox" name="terms" required />
          <span>
            J’accepte les <Link href="/cgu">conditions générales d’utilisation</Link>
          </span>
        </label>

        {error && <p className="auth-error" role="alert">{error}</p>}

        <button type="submit" className="auth-submit" disabled={loading}>
          {loading ? "Inscription…" : "S’inscrire"}
        </button>
      </form>

      <div className="auth-links">
        <p>
          Déjà membre ? <Link href={loginHref}><strong>Se connecter</strong></Link>
        </p>
      </div>
    </>
  );
}
