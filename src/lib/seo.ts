import type { Metadata } from "next";
import { siteProfile } from "@/data/site";
import {
  absoluteUrl,
  getSiteUrl,
  toAbsoluteImageUrl,
} from "@/lib/site-url";

export function buildPageMetadata(params: {
  title: string;
  description: string;
  path: string;
  canonical?: string | null;
  image?: string | null;
  type?: "website" | "article";
  publishedTime?: string;
}): Metadata {
  const url = params.canonical?.trim()
    ? absoluteUrl(params.canonical.trim())
    : absoluteUrl(params.path);
  const ogImage = toAbsoluteImageUrl(params.image);

  return {
    title: params.title,
    description: params.description,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: params.title,
      description: params.description,
      url,
      siteName: siteProfile.brandName,
      locale: "fr_FR",
      type: params.type ?? "website",
      ...(params.publishedTime ? { publishedTime: params.publishedTime } : {}),
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: params.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      site: "@Landrykayoyo",
      creator: "@Landrykayoyo",
      title: params.title,
      description: params.description,
      images: [ogImage],
    },
  };
}

export function buildGlobalSchemas() {
  const siteUrl = getSiteUrl();
  const logoUrl = toAbsoluteImageUrl("/og-landry-net.jpg");
  const sameAs = [
    siteProfile.linkedinUrl,
    siteProfile.youtubeUrl,
    siteProfile.xUrl,
    siteProfile.facebookUrl,
  ].filter(Boolean);

  return [
    {
      "@context": "https://schema.org",
      "@type": "ProfessionalService",
      "@id": `${siteUrl}/#service`,
      name: siteProfile.brandName,
      url: siteUrl,
      logo: logoUrl,
      image: logoUrl,
      description:
        "Architecture réseau, cybersécurité des systèmes critiques et développement d'applications web sur mesure pour les entreprises.",
      email: siteProfile.email,
      telephone: siteProfile.phone,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Lubumbashi",
        addressRegion: "Haut-Katanga",
        addressCountry: "CD",
      },
      sameAs,
      founder: {
        "@type": "Person",
        name: siteProfile.name,
        url: siteUrl,
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "Person",
      "@id": `${siteUrl}/#person`,
      name: siteProfile.name,
      alternateName: [siteProfile.fullName, siteProfile.brandName],
      jobTitle: siteProfile.title,
      description: siteProfile.tagline,
      url: siteUrl,
      image: toAbsoluteImageUrl(siteProfile.portraitImage),
      email: siteProfile.email,
      telephone: siteProfile.phone,
      sameAs,
    },
  ];
}
