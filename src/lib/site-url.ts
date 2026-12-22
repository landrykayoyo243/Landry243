/**
 * Source unique de vérité pour l'URL publique du site (SITE_URL).
 * Ne jamais coder l'URL du domaine en dur dans les pages, métadonnées ou le sitemap.
 */

function resolveSiteUrl(): string {
  const raw = process.env.SITE_URL?.trim() || "";
  const cleaned = raw.replace(/\/+$/, "");

  if (!cleaned) {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        "[SITE_URL] La variable d'environnement SITE_URL est obligatoire en production (ex: https://landrynet.vercel.app)."
      );
    }
    return "http://localhost:3000";
  }

  try {
    const parsed = new URL(cleaned);
    return parsed.origin;
  } catch {
    throw new Error(
      `[SITE_URL] Valeur invalide pour SITE_URL : "${raw}". Utilisez une URL complète avec protocole (ex: https://landrynet.vercel.app).`
    );
  }
}

export function getSiteUrl(): string {
  return resolveSiteUrl();
}

export function absoluteUrl(path = "/"): string {
  const base = getSiteUrl();
  if (!path || path === "/") return base;
  if (/^https?:\/\//i.test(path)) return path;
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  return `${base}${cleanPath}`;
}

export function toAbsoluteImageUrl(src?: string | null): string {
  if (!src || !src.trim()) {
    return absoluteUrl("/og-landry-net.jpg");
  }
  const trimmed = src.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return absoluteUrl(trimmed);
}
