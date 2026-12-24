"use client";

import { useEffect, useRef, useState } from "react";
import { ApiError } from "@/lib/api";

type Props = {
  open: boolean;
  /** Reçoit le mot de passe. Doit lancer une erreur si la confirmation échoue. */
  onConfirm: (password: string) => Promise<void>;
  onCancel: () => void;
};

/**
 * Pop-up affichée à un compte client qui publie son premier logement :
 * il confirme son mot de passe et son compte devient un compte hôte.
 */
export default function BecomeHostDialog({ open, onConfirm, onCancel }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // <dialog> natif : focus piégé dans la pop-up, Échap pour fermer
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      setError("");
      dialog.showModal();
    }
    if (!open && dialog.open) dialog.close();
  }, [open]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const password = String(new FormData(form).get("password"));

    setError("");
    setLoading(true);
    try {
      await onConfirm(password);
      form.reset();
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) setError("Mot de passe incorrect.");
      else if (err instanceof ApiError && err.status === 403)
        setError("Impossible de passer votre compte en compte hôte. Contactez le support.");
      else if (err instanceof ApiError) setError(err.message);
      else if (err instanceof Error && !(err instanceof TypeError)) setError(err.message);
      else setError("Impossible de contacter le serveur. Réessayez plus tard.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="add-dialog"
      aria-labelledby="become-host-title"
      onCancel={(e) => {
        e.preventDefault(); // Échap → on passe par onCancel pour garder l'état à jour
        if (!loading) onCancel();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current && !loading) onCancel(); // clic sur le fond
      }}
    >
      <form className="add-dialog-body" onSubmit={handleSubmit}>
        <h2 id="become-host-title" className="add-dialog-title">Devenez hôte Kasa</h2>
        <p className="add-dialog-text">
          C’est votre premier logement ! Pour le publier, votre compte va devenir un{" "}
          <strong>compte hôte</strong>. Confirmez votre mot de passe pour continuer.
        </p>

        <div className="add-field">
          <label htmlFor="confirm-password" className="add-label">Mot de passe</label>
          <input
            id="confirm-password"
            name="password"
            type="password"
            className="add-input"
            autoComplete="current-password"
            required
            autoFocus
          />
        </div>

        {error && <p className="add-error" role="alert">{error}</p>}

        <div className="add-dialog-actions">
          <button type="button" className="add-back" onClick={onCancel} disabled={loading}>
            Annuler
          </button>
          <button type="submit" className="add-submit" disabled={loading}>
            {loading ? "Vérification…" : "Confirmer et publier"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
