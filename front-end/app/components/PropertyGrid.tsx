"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { addFavorite, ApiError, getFavorites, removeFavorite, type Property } from "@/lib/api";
import { clearSession, getSession, loginUrl, onSessionChange } from "@/lib/auth";
import PropertyCard from "./PropertyCard";

export default function PropertyGrid({ properties }: { properties: Property[] }) {
  const router = useRouter();
  const [favorites, setFavorites] = useState<Set<string>>(new Set());

  // Charge les favoris de l'utilisateur connecté,
  // et recommence à chaque connexion / déconnexion
  useEffect(() => {
    function loadFavorites() {
      const session = getSession();
      if (!session) {
        setFavorites(new Set()); // déconnecté → plus aucun cœur rouge
        return;
      }
      getFavorites(session.user.id, session.token)
        .then((list) => setFavorites(new Set(list.map((p) => p.id))))
        .catch((err) => {
          if (err instanceof ApiError && err.status === 401) clearSession(); // token expiré
        });
    }

    loadFavorites();
    return onSessionChange(loadFavorites);
  }, []);

  async function toggleFavorite(id: string) {
    const session = getSession();

    // Non connecté → page de connexion
    if (!session) {
      router.push(loginUrl());
      return;
    }

    const wasFavorite = favorites.has(id);

    // Mise à jour immédiate de l'affichage
    setFavorites((prev) => {
      const next = new Set(prev);
      if (wasFavorite) next.delete(id);
      else next.add(id);
      return next;
    });

    try {
      if (wasFavorite) await removeFavorite(id, session.token);
      else await addFavorite(id, session.token);
    } catch (err) {
      // Échec → on annule le changement
      setFavorites((prev) => {
        const next = new Set(prev);
        if (wasFavorite) next.add(id);
        else next.delete(id);
        return next;
      });

      if (err instanceof ApiError && err.status === 401) {
        clearSession();
        router.push(loginUrl());
      }
    }
  }

  return (
    <div className="property-grid">
      {properties.map((property) => (
        <PropertyCard
          key={property.id}
          property={property}
          isFavorite={favorites.has(property.id)}
          onToggleFavorite={toggleFavorite}
        />
      ))}
    </div>
  );
}