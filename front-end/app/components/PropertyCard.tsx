import Link from "next/link";
import { imageUrl, type Property } from "@/lib/api";
import "./property-card.css";

type Props = {
  property: Property;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
};

export default function PropertyCard({ property, isFavorite, onToggleFavorite }: Props) {
  const cover = imageUrl(property.cover);

  return (
    <article className="card">
      {/* Toute la carte est cliquable → page détail */}
      <Link href={`/logement/${property.id}`} className="card-link">
        <div className="card-image">
          {cover ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={cover} alt={property.title} loading="lazy" />
          ) : (
            <div className="card-image-placeholder" aria-hidden="true" />
          )}
        </div>

        <div className="card-body">
          <h3 className="card-title">{property.title}</h3>
          {property.location && <p className="card-location">{property.location}</p>}
          <p className="card-price">
            <strong>{property.price_per_night}€</strong> par nuit
          </p>
        </div>
      </Link>

      {/* Bouton favori : en dehors du lien pour ne pas déclencher la navigation */}
      <button
        type="button"
        className={`card-fav ${isFavorite ? "is-active" : ""}`}
        onClick={() => onToggleFavorite(property.id)}
        aria-pressed={isFavorite}
        aria-label={isFavorite ? "Retirer des favoris" : "Ajouter aux favoris"}
      >
        <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
        </svg>
      </button>
    </article>
  );
}
