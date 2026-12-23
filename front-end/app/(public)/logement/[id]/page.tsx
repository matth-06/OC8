import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ApiError, getProperty, imageUrl, type PropertyDetail } from "@/lib/api";
import Gallery from "./Gallery";
import "./logement.css";

type Props = { params: Promise<{ id: string }> };

/** Récupère le logement, ou affiche la page 404 s'il n'existe pas */
async function loadProperty(id: string): Promise<PropertyDetail> {
  try {
    return await getProperty(id);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) notFound();
    throw err;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  try {
    const property = await getProperty(id);
    return { title: `${property.title} | Kasa`, description: property.description ?? undefined };
  } catch {
    return { title: "Page introuvable | Kasa" };
  }
}

export default async function LogementPage({ params }: Props) {
  const { id } = await params;
  const property = await loadProperty(id);

  // Photos : la galerie si elle existe, sinon la couverture
  const photos = (property.pictures?.length ? property.pictures : [property.cover])
    .map(imageUrl)
    .filter((url): url is string => Boolean(url));

  const host = property.host;
  const hostPicture = imageUrl(host?.picture);
  const rating = Math.round((property.rating_avg ?? 0) * 10) / 10;

  return (
    <div className="logement">
      {/* ===== RETOUR ===== */}
      <div className="logement-top">
        <Link href="/" className="logement-back">
          ← Retour aux annonces
        </Link>
      </div>

      <div className="logement-grid">
        {/* ===== GALERIE (carrousel) ===== */}
        <Gallery propertyId={property.id} title={property.title} photos={photos} />

        {/* ===== HÔTE ===== */}
        {host && (
          <aside className="logement-host">
            <h2 className="logement-host-title">Votre hôte</h2>

            <div className="logement-host-info">
              {hostPicture ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={hostPicture} alt={host.name} className="logement-host-picture" />
              ) : (
                <div className="logement-host-picture logement-host-initial" aria-hidden="true">
                  {host.name.charAt(0)}
                </div>
              )}
              <p className="logement-host-name">{host.name}</p>
              <p className="logement-rating" aria-label={`Note moyenne : ${rating} sur 5`}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                </svg>
                {rating}
              </p>
            </div>

            <div className="logement-host-actions">
              <Link href={`/messages?hote=${host.id}`} className="logement-button">
                Contacter l’hôte
              </Link>
              <Link href={`/messages?hote=${host.id}&logement=${property.id}`} className="logement-button">
                Envoyer un message
              </Link>
            </div>
          </aside>
        )}

        {/* ===== INFOS ===== */}
        <section className="logement-info">
          <h1 className="logement-title">{property.title}</h1>

          {property.location && (
            <p className="logement-location">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              {property.location}
            </p>
          )}

          {property.description && <p className="logement-description">{property.description}</p>}

          {property.equipments?.length > 0 && (
            <div className="logement-block">
              <h2 className="logement-subtitle">Équipements</h2>
              <ul className="logement-tags">
                {property.equipments.map((item) => (
                  <li key={item} className="logement-tag">{item}</li>
                ))}
              </ul>
            </div>
          )}

          {property.tags?.length > 0 && (
            <div className="logement-block">
              <h2 className="logement-subtitle">Catégorie</h2>
              <ul className="logement-tags">
                {property.tags.map((tag) => (
                  <li key={tag} className="logement-tag">{tag}</li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}