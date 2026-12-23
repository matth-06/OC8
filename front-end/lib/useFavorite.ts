"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { addFavorite, ApiError, getFavorites, removeFavorite } from "./api";
import { clearSession, getSession, loginUrl, onSessionChange } from "./auth";

/** Gère l'état favori d'UN logement pour l'utilisateur connecté */
export function useFavorite(propertyId: string) {
  const router = useRouter();
  const [isFavorite, setIsFavorite] = useState(false);

  // Le logement est-il dans les favoris ? Revérifié à chaque connexion / déconnexion
  useEffect(() => {
    function loadFavorite() {
      const session = getSession();
      if (!session) {
        setIsFavorite(false);
        return;
      }
      getFavorites(session.user.id, session.token)
        .then((list) => setIsFavorite(list.some((p) => p.id === propertyId)))
        .catch((err) => {
          if (err instanceof ApiError && err.status === 401) clearSession();
        });
    }

    loadFavorite();
    return onSessionChange(loadFavorite);
  }, [propertyId]);

  async function toggleFavorite() {
    const session = getSession();
    if (!session) {
      router.push(loginUrl());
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
        router.push(loginUrl());
      }
    }
  }

  return { isFavorite, toggleFavorite };
}