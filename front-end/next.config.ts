import type { NextConfig } from "next";

// Adresse du backend Kasa (Express)
const API_URL = process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";

const nextConfig: NextConfig = {
  // Next.js relaie ces chemins vers l'API : le navigateur ne parle qu'au site,
  // ce qui évite l'erreur CORS ("Impossible de contacter le serveur").
  async rewrites() {
    return [
      { source: "/api/:path*", destination: `${API_URL}/api/:path*` },
      { source: "/auth/:path*", destination: `${API_URL}/auth/:path*` },
      { source: "/uploads/:path*", destination: `${API_URL}/uploads/:path*` },
    ];
  },
};

export default nextConfig;