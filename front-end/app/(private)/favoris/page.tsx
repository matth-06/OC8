import type { Metadata } from "next";
import FavoritesList from "./FavoritesList";
import "./favoris.css";

export const metadata: Metadata = {
  title: "Vos favoris | Kasa",
};

export default function FavorisPage() {
  return (
    <div className="favoris">
      <section className="favoris-intro">
        <h1 className="favoris-title">Vos favoris</h1>
        <p>
          Retrouvez ici tous les logements que vous avez aimés.
          <br />
          Prêts à réserver ? Un simple clic et votre prochain séjour est en route.
        </p>
      </section>

      {/* La liste dépend de l'utilisateur connecté → chargée dans le navigateur */}
      <FavoritesList />
    </div>
  );
}
