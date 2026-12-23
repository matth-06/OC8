"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ApiError, login } from "@/lib/api";
import { saveSession } from "@/lib/auth";

export default function LoginForm({ redirectTo }: { redirectTo: string }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email")).trim();
    const password = String(form.get("password"));

    setError("");
    setLoading(true);

    try {
      const session = await login(email, password);
      saveSession(session);
      router.push(redirectTo);
      router.refresh();
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setError("Email ou mot de passe incorrect.");
      } else if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("Impossible de contacter le serveur. Réessayez plus tard.");
      }
      setLoading(false);
    }
  }

  const signupHref =
    redirectTo === "/" ? "/signup" : `/signup?redirect=${encodeURIComponent(redirectTo)}`;

  return (
    <>
      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="auth-field">
          <label htmlFor="email" className="auth-label">Adresse email</label>
          <input id="email" name="email" type="email" className="auth-input" autoComplete="email" required />
        </div>

        <div className="auth-field">
          <label htmlFor="password" className="auth-label">Mot de passe</label>
          <input id="password" name="password" type="password" className="auth-input" autoComplete="current-password" required />
        </div>

        {error && <p className="auth-error" role="alert">{error}</p>}

        <button type="submit" className="auth-submit" disabled={loading}>
          {loading ? "Connexion…" : "Se connecter"}
        </button>
      </form>

      <div className="auth-links">
        <Link href="/mot-de-passe-oublie">Mot de passe oublié</Link>
        <p>
          Pas encore de compte ? <Link href={signupHref}><strong>Inscrivez-vous</strong></Link>
        </p>
      </div>
    </>
  );
}
