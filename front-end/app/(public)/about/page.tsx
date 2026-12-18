import type { Metadata } from "next";
import Image from "next/image";
import "./about.css";

export const metadata: Metadata = {
  title: "À propos | Kasa",
  description: "Découvrez Kasa et notre mission : des logements uniques chez des hôtes passionnés.",
};

export default function APropos() {
  return (
    <div className="about">
      {/* ===== INTRO ===== */}
      <section className="about-intro">
        <h1 className="about-title">À propos</h1>
        <p>Chez Kasa, nous croyons que chaque voyage mérite un lieu unique où se sentir bien.</p>
        <p>
          Depuis notre création, nous mettons en relation des voyageurs en quête d’authenticité avec
          des hôtes passionnés qui aiment partager leur région et leurs bonnes adresses.
        </p>
      </section>

      {/* ===== GRANDE IMAGE ===== */}
      <Image
        src="/image/about/image1.svg"
        alt="Maison en bois entourée d’arbres au coucher du soleil"
        width={1200}
        height={500}
        priority
        className="about-banner"
      />

      {/* ===== MISSION ===== */}
      <section className="about-mission">
        <div className="about-mission-text">
          <h2 className="about-mission-title">Notre mission est simple :</h2>
          <ol className="about-mission-list">
            <li>Offrir une plateforme fiable et simple d’utilisation</li>
            <li>Proposer des hébergements variés et de qualité</li>
            <li>Favoriser des échanges humains et chaleureux entre hôtes et voyageurs</li>
          </ol>
          <p className="about-mission-highlight">
            Que vous cherchiez un appartement cosy en centre-ville, une maison en bord de mer ou un
            chalet à la montagne, Kasa vous accompagne pour que chaque séjour devienne un souvenir
            inoubliable.
          </p>
        </div>

        <Image
          src="/image/about/image2.svg"
          alt="Chalet en bois avec une grande façade vitrée"
          width={540}
          height={500}
          className="about-mission-image"
        />
      </section>
    </div>
  );
}