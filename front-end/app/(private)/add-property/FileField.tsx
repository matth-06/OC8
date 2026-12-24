"use client";

import { useRef } from "react";

type Props = {
  id: string;
  file: File | null;
  onChange: (file: File | null) => void;
  label: string; // pour les lecteurs d'écran
};

/** Champ image : affiche le nom du fichier choisi + bouton « + » qui ouvre le sélecteur */
export default function FileField({ id, file, onChange, label }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="add-file">
      <input
        ref={inputRef}
        id={id}
        type="file"
        accept="image/*"
        className="add-file-input"
        onChange={(e) => onChange(e.target.files?.[0] ?? null)}
      />

      <button type="button" className="add-input add-file-name" onClick={() => inputRef.current?.click()}>
        {file ? file.name : <span className="add-placeholder">Choisir une image…</span>}
      </button>

      {file ? (
        <button
          type="button"
          className="add-square is-light"
          onClick={() => {
            onChange(null);
            if (inputRef.current) inputRef.current.value = "";
          }}
          aria-label={`Retirer : ${label}`}
        >
          ×
        </button>
      ) : (
        <button
          type="button"
          className="add-square"
          onClick={() => inputRef.current?.click()}
          aria-label={`Choisir : ${label}`}
        >
          +
        </button>
      )}
    </div>
  );
}
