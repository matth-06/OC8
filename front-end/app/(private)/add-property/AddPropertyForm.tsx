"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError, createProperty, login, updateUser, uploadImage, type UploadPurpose } from "@/lib/api";
import { clearSession, getSession, saveSession, type Session } from "@/lib/auth";
import BecomeHostDialog from "./BecomeHostDialog";
import FileField from "./FileField";

const EQUIPMENTS = [
  "Micro-Ondes", "Douche italienne", "Frigo", "WIFI", "Parking", "Sèche Cheveux",
  "Machine à laver", "Cuisine équipée", "Télévision", "Chambre Séparée", "Climatisation",
  "Frigo Américain", "Clic-clac", "Four", "Rangements", "Lit", "Bouilloire", "SDB",
  "Toilettes sèches", "Cintres", "Baie vitrée", "Hotte", "Baignoire", "Vue Parc",
];

const CATEGORIES = [
  "Parc", "Night Life", "Culture", "Nature", "Touristique",
  "Vue sur mer", "Pour les couples", "Famille", "Forêt",
];

/** Une ligne « Image du logement » (clé stable pour React) */
type PictureRow = { key: number; file: File | null };

/** Données du formulaire, gardées le temps de confirmer le mot de passe */
type Draft = {
  title: string;
  description: string;
  location: string;
  price: number;
  hostName: string;
  equipments: string[];
  tags: string[];
  cover: File;
  pictures: File[];
  hostPicture: File | null;
};

export default function AddPropertyForm() {
  const router = useRouter();
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);

  // Images
  const [cover, setCover] = useState<File | null>(null);
  const [pictures, setPictures] = useState<PictureRow[]>([{ key: 0, file: null }]);
  const [hostPicture, setHostPicture] = useState<File | null>(null);

  // Catégories (cochées + personnalisées)
  const [categories, setCategories] = useState<string[]>(CATEGORIES);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [newTag, setNewTag] = useState("");

  const [error, setError] = useState("");
  const [step, setStep] = useState<"" | "upload" | "create">("");

  // Compte client : brouillon en attente de la confirmation du mot de passe
  const [pendingDraft, setPendingDraft] = useState<Draft | null>(null);

  useEffect(() => {
    setSession(getSession());
    setReady(true);
  }, []);

  // ===== IMAGES DU LOGEMENT =====
  const setPicture = (key: number, file: File | null) =>
    setPictures((rows) => rows.map((row) => (row.key === key ? { ...row, file } : row)));

  const addPictureRow = () =>
    setPictures((rows) => [...rows, { key: Math.max(...rows.map((r) => r.key)) + 1, file: null }]);

  const removePictureRow = (key: number) =>
    setPictures((rows) => (rows.length > 1 ? rows.filter((r) => r.key !== key) : [{ key, file: null }]));

  // ===== CATÉGORIES =====
  const toggleTag = (tag: string) =>
    setSelectedTags((tags) => (tags.includes(tag) ? tags.filter((t) => t !== tag) : [...tags, tag]));

  function addCustomTag() {
    const tag = newTag.trim();
    if (!tag) return;
    const existing = categories.find((c) => c.toLowerCase() === tag.toLowerCase());
    if (!existing) setCategories((list) => [...list, tag]);
    const name = existing ?? tag;
    setSelectedTags((tags) => (tags.includes(name) ? tags : [...tags, name])); // ajoutée = cochée
    setNewTag("");
  }

  // ===== ENVOI =====
  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!session) return;

    const form = new FormData(e.currentTarget);
    const postalCode = String(form.get("postalCode")).trim();
    const city = String(form.get("location")).trim();

    if (!cover) {
      setError("Ajoutez une image de couverture.");
      return;
    }
    setError("");

    const draft: Draft = {
      title: String(form.get("title")).trim(),
      description: String(form.get("description")).trim(),
      location: postalCode ? `${city} (${postalCode})` : city, // l'API n'a pas de champ code postal
      price: Number(form.get("price")),
      hostName: String(form.get("hostName")).trim(),
      equipments: form.getAll("equipments").map(String),
      tags: selectedTags,
      cover,
      pictures: pictures.flatMap((row) => (row.file ? [row.file] : [])),
      hostPicture,
    };

    // Premier logement d'un compte client → on demande d'abord le mot de passe
    if (session.user.role === "client") {
      setPendingDraft(draft);
      return;
    }

    publish(draft, session.token);
  }

  /**
   * Compte client → compte hôte, après confirmation du mot de passe.
   * Lance une erreur si le mot de passe est faux (affichée dans la pop-up).
   */
  async function becomeHost(password: string) {
    if (!session?.user.email) throw new Error("Adresse email du compte introuvable. Reconnectez-vous.");
    const email = session.user.email;

    // 1) Vérifie le mot de passe (l'API renvoie 401 s'il est faux)
    const confirmed = await login(email, password);

    // 2) Passe le compte en « owner »
    await updateUser(confirmed.user.id, { role: "owner" }, confirmed.token);

    // 3) Nouveau jeton : l'ancien indique encore le rôle « client »
    const upgraded = await login(email, password);
    saveSession(upgraded);
    setSession(upgraded);

    // 4) Publication du logement avec le nouveau jeton
    const draft = pendingDraft!;
    setPendingDraft(null);
    publish(draft, upgraded.token);
  }

  async function publish(draft: Draft, token: string) {
    setError("");

    try {
      // 1) Envoi des images à l'API → elle renvoie leur URL
      setStep("upload");
      const upload = (file: File, purpose: UploadPurpose) =>
        uploadImage(file, token, purpose).then((res) => res.url);

      const coverUrl = await upload(draft.cover, "property-cover");
      const pictureUrls: string[] = [];
      for (const file of draft.pictures) pictureUrls.push(await upload(file, "property-picture"));
      const hostPictureUrl = draft.hostPicture ? await upload(draft.hostPicture, "user-picture") : undefined;

      // 2) Création du logement avec ces URLs
      setStep("create");
      const created = await createProperty(
        {
          title: draft.title,
          description: draft.description || undefined,
          location: draft.location,
          price_per_night: draft.price,
          cover: coverUrl,
          pictures: [coverUrl, ...pictureUrls],
          host: { name: draft.hostName, picture: hostPictureUrl },
          equipments: draft.equipments,
          tags: draft.tags,
        },
        token,
      );

      // 3) Direction la page du nouveau logement
      router.push(`/logement/${created.id}`);
    } catch (err) {
      setStep("");
      if (err instanceof ApiError && err.status === 401) {
        clearSession(); // session expirée → proxy.ts renverra vers /login
        router.refresh();
      } else if (err instanceof ApiError && err.status === 403) {
        setError("Votre compte n’a pas le droit d’ajouter un logement (rôle hôte requis).");
      } else if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("Impossible de contacter le serveur. Réessayez plus tard.");
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  if (!ready) return null;

  const sending = step !== "";

  return (
    <>
      <button type="button" className="add-back" onClick={() => router.back()}>
        ← Retour
      </button>

      <div className="add-head">
        <h1 className="add-title">Ajouter une propriété</h1>
        {/* Bouton en dehors du <form> : relié par l'attribut form="…" */}
        <button type="submit" form="add-property" className="add-submit" disabled={sending}>
          {step === "upload" ? "Envoi des images…" : step === "create" ? "Création…" : "Ajouter"}
        </button>
      </div>

      {error && <p className="add-error" role="alert">{error}</p>}

      <form id="add-property" className="add-grid" onSubmit={handleSubmit}>
        {/* ===== INFORMATIONS ===== */}
        <section className="add-card add-area-infos">
          <div className="add-field">
            <label htmlFor="title" className="add-label">Titre de la propriété</label>
            <input id="title" name="title" className="add-input" placeholder="Ex : Appartement cosy au coeur de Paris" required />
          </div>

          <div className="add-field">
            <label htmlFor="description" className="add-label">Description</label>
            <textarea id="description" name="description" className="add-input add-textarea" placeholder="Décrivez votre propriété en détail..." rows={6} />
          </div>

          <div className="add-field">
            <label htmlFor="postalCode" className="add-label">Code postal</label>
            <input id="postalCode" name="postalCode" className="add-input" inputMode="numeric" pattern="[0-9]{5}" title="5 chiffres" autoComplete="postal-code" />
          </div>

          <div className="add-field">
            <label htmlFor="location" className="add-label">Localisation</label>
            <input id="location" name="location" className="add-input" placeholder="Ex : Ile de France - Paris 17e" required />
          </div>

          <div className="add-field">
            <label htmlFor="price" className="add-label">Prix par nuit (€)</label>
            <input id="price" name="price" type="number" min="1" step="1" className="add-input" placeholder="Ex : 100" required />
          </div>
        </section>

        {/* ===== IMAGES ===== */}
        <section className="add-card add-area-images">
          <div className="add-field">
            <label htmlFor="cover" className="add-label">Image de couverture</label>
            <FileField id="cover" label="image de couverture" file={cover} onChange={setCover} />
          </div>

          <div className="add-field">
            <label htmlFor={`picture-${pictures[0].key}`} className="add-label">Image du logement</label>
            {pictures.map((row, i) => (
              <div key={row.key} className="add-picture-row">
                <FileField
                  id={`picture-${row.key}`}
                  label={`image du logement ${i + 1}`}
                  file={row.file}
                  onChange={(file) => (file ? setPicture(row.key, file) : removePictureRow(row.key))}
                />
              </div>
            ))}
            <button type="button" className="add-link" onClick={addPictureRow}>
              +Ajouter une image
            </button>
          </div>
        </section>

        {/* ===== HÔTE ===== */}
        <section className="add-card add-area-host">
          <div className="add-field">
            <label htmlFor="hostName" className="add-label">Nom de l’hôte</label>
            <input id="hostName" name="hostName" className="add-input" defaultValue={session?.user.name ?? ""} required />
          </div>

          <div className="add-field">
            <label htmlFor="hostPicture" className="add-label">Photo de profil</label>
            <FileField id="hostPicture" label="photo de profil" file={hostPicture} onChange={setHostPicture} />
          </div>
        </section>

        {/* ===== ÉQUIPEMENTS ===== */}
        <fieldset className="add-card add-area-equipments">
          <legend className="add-label add-legend">Équipements</legend>
          <div className="add-checkboxes">
            {EQUIPMENTS.map((item) => (
              <label key={item} className="add-checkbox">
                <input type="checkbox" name="equipments" value={item} />
                <span>{item}</span>
              </label>
            ))}
          </div>
        </fieldset>

        {/* ===== CATÉGORIES ===== */}
        <fieldset className="add-card add-area-categories">
          <legend className="add-label add-legend">Catégories</legend>
          <div className="add-tags">
            {categories.map((tag) => {
              const selected = selectedTags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  className={`add-tag ${selected ? "is-selected" : ""}`}
                  aria-pressed={selected}
                  onClick={() => toggleTag(tag)}
                >
                  {tag}
                </button>
              );
            })}
          </div>

          <div className="add-field add-custom-tag">
            <label htmlFor="newTag" className="add-label">Ajouter une catégorie personnalisée</label>
            <div className="add-file">
              <input
                id="newTag"
                className="add-input"
                placeholder="Nouveau tag"
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault(); // Entrée ajoute le tag au lieu d'envoyer le formulaire
                    addCustomTag();
                  }
                }}
              />
              <button type="button" className="add-square" onClick={addCustomTag} aria-label="Ajouter ce tag">
                +
              </button>
            </div>
          </div>
        </fieldset>
      </form>

      {/* Pop-up de confirmation du mot de passe (compte client uniquement) */}
      <BecomeHostDialog
        open={pendingDraft !== null}
        onConfirm={becomeHost}
        onCancel={() => setPendingDraft(null)}
      />
    </>
  );
}