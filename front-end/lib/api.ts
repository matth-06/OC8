// =====================================================
// Kasa – Client API (types + fonctions d'appel)
// Basé sur openapi.json du backend
// =====================================================

/**
 * Adresse de l'API :
 * - côté serveur (pages rendues par Next.js) : on appelle l'API directement ;
 * - côté navigateur : on passe par Next.js (voir "rewrites" dans next.config.ts),
 *   donc chemin relatif "" → pas de problème de CORS.
 */
const SERVER_API_URL = process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";
export const API_URL = typeof window === "undefined" ? SERVER_API_URL : "";

// ===== TYPES =====

export type Role = "owner" | "client" | "admin";

export type User = {
  id: number;
  name: string;
  picture: string | null;
  role: Role;
};

export type AuthUser = User & { email: string | null };

export type AuthResponse = {
  token: string;
  user: AuthUser;
};

export type PropertyHost = {
  id: number;
  name: string;
  picture: string | null;
};

export type Property = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  cover: string | null;
  location: string | null;
  price_per_night: number;
  rating_avg: number;
  ratings_count: number;
  host: PropertyHost;
};

export type PropertyDetail = Property & {
  pictures: string[];
  equipments: string[];
  tags: string[];
};

export type PropertyCreate = {
  title: string;
  description?: string;
  cover?: string;
  location?: string;
  price_per_night?: number;
  host_id?: number;
  host?: { name: string; picture?: string }; // hôte décrit directement (au lieu de host_id)
  pictures?: string[];
  equipments?: string[];
  tags?: string[];
};

export type Rating = {
  id: number;
  score: number;
  comment: string | null;
  created_at: string;
  user: User;
};

export type RatingsSummary = {
  rating_avg: number;
  ratings_count: number;
  ratings: Rating[];
};

export type UploadPurpose = "property-cover" | "property-picture" | "user-picture" | "other";

export type UploadResponse = {
  url: string;
  filename: string;
  size: number;
  mimetype: string;
  purpose: UploadPurpose | null;
  property_id: string | null;
  instructions: string;
};

// ===== ERREUR =====

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = "ApiError";
  }
}

// ===== REQUÊTE GÉNÉRIQUE =====

type RequestOptions = RequestInit & { token?: string | null };

async function request<T>(path: string, { token, headers, ...options }: RequestOptions = {}): Promise<T> {
  const isFormData = options.body instanceof FormData;

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
  });

  if (!res.ok) {
    const data = await res.json().catch(() => null);
    throw new ApiError(res.status, data?.error ?? `Erreur ${res.status}`);
  }

  if (res.status === 204) return undefined as T;
  return res.json();
}

// ===== IMAGES =====

/** Les images de l'API (/uploads/...) passent aussi par Next.js : on garde le chemin tel quel */
export function imageUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  return url;
}

// ===== AUTH =====

export const login = (email: string, password: string) =>
  request<AuthResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });

export const register = (data: { name: string; email: string; password: string; role?: "owner" | "client" }) =>
  request<AuthResponse>("/auth/register", {
    method: "POST",
    body: JSON.stringify(data),
  });

// ===== UTILISATEURS =====

/** Modifie son propre profil (ou n'importe lequel si admin). Seul un admin peut donner le rôle admin. */
export const updateUser = (
  id: number,
  data: { name?: string; picture?: string | null; role?: Role },
  token: string,
) =>
  request<User>(`/api/users/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
    token,
  });

// ===== LOGEMENTS =====

export const getProperties = () =>
  request<Property[]>("/api/properties", { cache: "no-store" });

export const getProperty = (id: string) =>
  request<PropertyDetail>(`/api/properties/${encodeURIComponent(id)}`, { cache: "no-store" });

export const createProperty = (data: PropertyCreate, token: string) =>
  request<PropertyDetail>("/api/properties", {
    method: "POST",
    body: JSON.stringify(data),
    token,
  });

// ===== NOTES =====

export const getRatings = (propertyId: string) =>
  request<Rating[]>(`/api/properties/${encodeURIComponent(propertyId)}/ratings`, { cache: "no-store" });

export const addRating = (propertyId: string, data: { user_id: number; score: number; comment?: string }) =>
  request<RatingsSummary>(`/api/properties/${encodeURIComponent(propertyId)}/ratings`, {
    method: "POST",
    body: JSON.stringify(data),
  });

// ===== FAVORIS =====

export const getFavorites = (userId: number, token: string) =>
  request<Property[]>(`/api/users/${userId}/favorites`, { token, cache: "no-store" });

export const addFavorite = (propertyId: string, token: string) =>
  request<{ ok: boolean }>(`/api/properties/${encodeURIComponent(propertyId)}/favorite`, {
    method: "POST",
    token,
  });

export const removeFavorite = (propertyId: string, token: string) =>
  request<{ ok: boolean }>(`/api/properties/${encodeURIComponent(propertyId)}/favorite`, {
    method: "DELETE",
    token,
  });

// ===== UPLOAD =====

export const uploadImage = (file: File, token: string, purpose?: UploadPurpose, propertyId?: string) => {
  const form = new FormData();
  form.append("file", file);
  if (purpose) form.append("purpose", purpose);
  if (propertyId) form.append("property_id", propertyId);

  return request<UploadResponse>("/api/uploads/image", {
    method: "POST",
    body: form,
    token,
  });
};