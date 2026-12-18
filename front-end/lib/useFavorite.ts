"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { addFavorite, ApiError, getFavorites, removeFavorite } from "./api";
import { clearSession, getSession } from "./auth";

/** Gère l'état favori d'UN logement pour l'utilisateur connecté */
export function useFavorite(propertyId: string) {
  const router = useRouter();
  const [isFavorite, setIsFavorite] = useState(false);

  // Au chargement : le logement est-il déjà dans les favoris ?
  useEffect(() => {
    const session = getSession();
    if (!session) return;

    getFavorites(session.user.id, session.token)
      .then((list) => setIsFavorite(list.some((p) => p.id === propertyId)))
      .catch((err) => {
        if (err instanceof ApiError && err.status === 401) clearSession();
      });
  }, [propertyId]);

  async function toggleFavorite() {
    const session = getSession();
    if (!session) {
      router.push("/connexion");
      return;
    }

    const was = isFavorite;
    setIsFavorite(!was); // mise à jour immédiate

    try {
      if (was) await removeFavorite(propertyId, session.token);
      else await addFavorite(propertyId, session.token);
    } catch (err) {
      setIsFavorite(was); // échec → on annule
      if (err instanceof ApiError && err.status === 401) {
        clearSession();
        router.push("/connexion");
      }
    }
  }

  return { isFavorite, toggleFavorite };
}
