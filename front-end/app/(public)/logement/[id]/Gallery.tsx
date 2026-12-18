"use client";

import { useRef, useState } from "react";
import { useFavorite } from "@/lib/useFavorite";

type Props = {
  propertyId: string;
  title: string;
  photos: string[];
};

export default function Gallery({ propertyId, title, photos }: Props) {
  const [current, setCurrent] = useState(0);
  const { isFavorite, toggleFavorite } = useFavorite(propertyId);
  const touchStartX = useRef<number | null>(null);

  const total = photos.length;
  const hasSeveral = total > 1;

  // Navigation en boucle : après la dernière photo on revient à la première
  const goTo = (index: number) => setCurrent((index + total) % total);
  const prev = () => goTo(current - 1);
  const next = () => goTo(current + 1);

  // Vignettes = les 4 photos qui suivent la photo affichée
  const thumbnails = Array.from({ length: Math.min(4, total - 1) }, (_, i) => (current + 1 + i) % total);

  // Glisser du doigt sur mobile
  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const diff = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(diff) > 50) (diff > 0 ? prev : next)();
    touchStartX.current = null;
  };

  // Flèches du clavier quand le carrousel a le focus
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowLeft") prev();
    if (e.key === "ArrowRight") next();
  };

  return (
    <section
      className={`logement-gallery ${thumbnails.length === 0 ? "is-single" : ""}`}
      aria-roledescription="carrousel"
      aria-label="Photos du logement"
    >
      {/* ===== PHOTO PRINCIPALE ===== */}
      <div
        className="logement-main"
        tabIndex={hasSeveral ? 0 : -1}
        onKeyDown={hasSeveral ? onKeyDown : undefined}
        onTouchStart={hasSeveral ? onTouchStart : undefined}
        onTouchEnd={hasSeveral ? onTouchEnd : undefined}
      >
        {total > 0 ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={photos[current]}
            src={photos[current]}
            alt={`${title} – photo ${current + 1} sur ${total}`}
            className="logement-photo logement-main-photo"
          />
        ) : (
          <div className="logement-photo logement-main-photo logement-photo-empty" aria-hidden="true" />
        )}

        {/* Favori */}
        <button
          type="button"
          className={`logement-fav ${isFavorite ? "is-active" : ""}`}
          onClick={toggleFavorite}
          aria-pressed={isFavorite}
          aria-label={isFavorite ? "Retirer des favoris" : "Ajouter aux favoris"}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
          </svg>
        </button>

        {hasSeveral && (
          <>
            <button type="button" className="logement-arrow is-prev" onClick={prev} aria-label="Photo précédente">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m15 18-6-6 6-6" />
              </svg>
            </button>
            <button type="button" className="logement-arrow is-next" onClick={next} aria-label="Photo suivante">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
            <p className="logement-counter" aria-live="polite">
              {current + 1} / {total}
            </p>
          </>
        )}
      </div>

      {/* ===== VIGNETTES (cliquables) ===== */}
      {thumbnails.map((index) => (
        <button
          key={index}
          type="button"
          className="logement-thumb"
          onClick={() => goTo(index)}
          aria-label={`Afficher la photo ${index + 1}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photos[index]} alt="" className="logement-photo" loading="lazy" />
        </button>
      ))}
    </section>
  );
}
