"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ApiError, getFavorites, removeFavorite, type Property } from "@/lib/api";
import { clearSession, getSession, loginUrl, onSessionChange } from "@/lib/auth";
import PropertyCard from "@/app/components/PropertyCard";

type Status = "loading" | "logged-out" | "error" | "ready";

export default function FavoritesList() {
  const router = useRouter();
  const [status, setStatus] = useState<Status>("loading");
  const [favorites, setFavorites] = useState<Property[]>([]);

  // Les favoris sont enregistrés dans l'API, liés au compte :
  // en revenant plus tard (toujours connecté), on les retrouve ici.
  useEffect(() => {
    function loadFavorites() {
      const session = getSession();
      if (!session) {
        setFavorites([]);
        setStatus("logged-out");
        return;
      }

      setStatus("loading");
      getFavorites(session.user.id, session.token)
        .then((list) => {
          setFavorites(list);
          setStatus("ready");
        })
        .catch((err) => {
          if (err instanceof ApiError && err.status === 401) {
            clearSession(); // token expiré → l'écran "connectez-vous" s'affiche
          } else {
            setStatus("error");
          }
        });
    }

    loadFavorites();
    return onSessionChange(loadFavorites);
  }, []);

  // Clic sur le cœur → on retire le logement des favoris
  async function handleRemove(id: string) {
    const session = getSession();
    if (!session) {
      router.push(loginUrl());
      return;
    }

    const previous = favorites;
    setFavorites((list) => list.filter((p) => p.id !== id)); // la carte disparaît tout de suite

    try {
      await removeFavorite(id, session.token);
    } catch (err) {
      setFavorites(previous); // échec → la carte revient
      if (err instanceof ApiError && err.status === 401) {
        clearSession();
        router.push(loginUrl());
      }
    }
  }

  if (status === "loading") {
    return <p className="favoris-message">Chargement de vos favoris…</p>;
  }

  if (status === "logged-out") {
    return (
      <div className="favoris-empty">
        <p>Connectez-vous pour retrouver les logements que vous avez aimés.</p>
        <Link href="/login?redirect=%2Ffavoris" className="favoris-button">
          Se connecter
        </Link>
      </div>
    );
  }

  if (status === "error") {
    return (
      <p className="favoris-message">
        Impossible de charger vos favoris pour le moment. Réessayez plus tard.
      </p>
    );
  }

  if (favorites.length === 0) {
    return (
      <div className="favoris-empty">
        <p>Vous n’avez pas encore de favoris. Cliquez sur le cœur d’un logement pour l’ajouter ici.</p>
        <Link href="/#logements" className="favoris-button">
          Voir les logements
        </Link>
      </div>
    );
  }

  return (
    <div className="property-grid">
      {favorites.map((property) => (
        <PropertyCard
          key={property.id}
          property={property}
          isFavorite
          onToggleFavorite={handleRemove}
        />
      ))}
    </div>
  );
}
