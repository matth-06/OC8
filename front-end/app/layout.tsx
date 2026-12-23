import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import AuthButton from "./components/AuthButton";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Kasa",
  description: "Kasa – des logements uniques chez des hôtes passionnés",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={inter.variable}>
      <body>
        {/* ===== HEADER ===== */}
        <header className="header">
          <nav className="header-nav" aria-label="Navigation principale">
            <ul className="header-links">
              <li>
                <Link href="/" className="header-link">Accueil</Link>
              </li>
              <li>
                <Link href="/about" className="header-link">À propos</Link>
              </li>
            </ul>

            <Link href="/" className="header-logo" aria-label="Kasa – Accueil">
              <Image src="/image/logo.svg" alt="Kasa" width={114} height={41} priority />
            </Link>

            <div className="header-actions">
              <Link href="/ajouter-un-logement" className="header-add">
                +Ajouter un logement
              </Link>

              <div className="header-icons">
                <Link href="/favoris" className="header-link" aria-label="Mes favoris">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                  </svg>
                </Link>

                <span className="header-dot" aria-hidden="true" />

                <Link href="/messages" className="header-link" aria-label="Messagerie">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                  </svg>
                </Link>
              </div>

              {/* Connexion / Déconnexion */}
              <AuthButton />
            </div>
          </nav>
        </header>

        {/* ===== CONTENU DE LA PAGE ===== */}
        <main className="page-content">{children}</main>

        {/* ===== FOOTER ===== */}
        <footer className="footer">
          <div className="footer-inner">
            <Link href="/" className="footer-logo" aria-label="Kasa – Accueil">
              <Image src="/image/homeLogo.svg" alt="Kasa" width={47} height={54} />
            </Link>
            <p className="footer-copyright">© 2025 Kasa. All rights reserved</p>
          </div>
        </footer>
      </body>
    </html>
  );
}