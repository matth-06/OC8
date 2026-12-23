import Image from "next/image";
import { getProperties, type Property } from "@/lib/api";
import PropertyGrid from "./components/PropertyGrid";
import "./home.css";

const STEPS = [
  {
    title: "Recherchez",
    text: "Entrez votre destination, vos dates et laissez Kasa faire le reste",
  },
  {
    title: "Réservez",
    text: "Profitez d’une plateforme sécurisée et de profils d’hôtes vérifiés.",
  },
  {
    title: "Vivez l’expérience",
    text: "Installez-vous, profitez de votre séjour, et sentez-vous chez vous, partout.",
  },
];

export default async function Home() {
  let properties: Property[] = [];
  let error = false;

  try {
    properties = await getProperties();
  } catch {
    error = true;
  }

  return (
    <div className="home">
      {/* ===== INTRO ===== */}
      <section className="home-intro">
        <h1 className="home-title">Chez vous, partout et ailleurs</h1>
        <p>
          Avec Kasa, vivez des séjours uniques dans des hébergements chaleureux, sélectionnés avec
          soin par nos hôtes.
        </p>
      </section>

      {/* ===== BANNIÈRE ===== */}
      <Image
        src="/image/home/banner.svg"
        alt="Maison en bois sombre au milieu des herbes hautes"
        width={1200}
        height={500}
        priority
        className="home-banner"
      />

      {/* ===== LOGEMENTS ===== */}
      <section id="logements" className="home-properties" aria-label="Nos logements">
        {error ? (
          <p className="home-message">
            Impossible de charger les logements pour le moment. Réessayez plus tard.
          </p>
        ) : properties.length === 0 ? (
          <p className="home-message">Aucun logement disponible pour le moment.</p>
        ) : (
          <PropertyGrid properties={properties} />
        )}
      </section>

      {/* ===== COMMENT ÇA MARCHE ===== */}
      <section className="home-how">
        <h2 className="home-how-title">Comment ça marche ?</h2>
        <p className="home-how-text">
          Que vous partiez pour un week-end improvisé, des vacances en famille ou un voyage
          professionnel, Kasa vous aide à trouver un lieu qui vous ressemble.
        </p>

        <ul className="home-steps">
          {STEPS.map((step) => (
            <li key={step.title} className="home-step">
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
