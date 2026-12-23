import type { Metadata } from "next";
import Link from "next/link";
import "./not-found.css";

export const metadata: Metadata = {
  title: "Page introuvable | Kasa",
};

export default function NotFound() {
  return (
    <div className="not-found">
      <h1 className="not-found-code">404</h1>
      <p className="not-found-text">
        Il semble que la page que vous cherchez ait pris des vacances… ou n’ait jamais existé.
      </p>

      <div className="not-found-actions">
        <Link href="/" className="not-found-button">
          Accueil
        </Link>
        <Link href="/#logements" className="not-found-button">
          Logements
        </Link>
      </div>
    </div>
  );
}
