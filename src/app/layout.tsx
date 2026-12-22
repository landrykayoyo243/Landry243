import type { Metadata } from "next";
import { NewsletterPopup } from "@/components/NewsletterPopup";
import { buildGlobalSchemas } from "@/lib/seo";
import { absoluteUrl, getSiteUrl, toAbsoluteImageUrl } from "@/lib/site-url";
import "./globals.css";

export function generateMetadata(): Metadata {
  const siteUrl = getSiteUrl();
  const isPreview = process.env.VERCEL_ENV === "preview";
  const ogImage = toAbsoluteImageUrl("/og-landry-net.jpg");

  const defaultTitle =
    "Landry Kayoyo | Infrastructures IT, Cybersécurité & Ingénierie Web";
  const defaultDescription =
    "Landry Net accompagne les entreprises exigeantes dans l'architecture réseau, la cybersécurité des systèmes critiques et le développement d'applications web sur mesure.";

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: defaultTitle,
      template: "%s | Landry Kayoyo — Landry Net",
    },
    description: defaultDescription,
    alternates: {
      canonical: absoluteUrl("/"),
    },
    icons: {
      icon: "/favicon.png",
    },
    robots: isPreview
      ? { index: false, follow: false }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-image-preview": "large",
            "max-snippet": -1,
            "max-video-preview": -1,
          },
        },
    verification: {
      google: "7i407FtKGpD5q2BAf_JbE73Wc2niO1tXYjZ5n8sxq1I",
    },
    openGraph: {
      type: "website",
      locale: "fr_FR",
      siteName: "Landry Net",
      url: siteUrl,
      title: defaultTitle,
      description: defaultDescription,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: "Landry Kayoyo — Infrastructures IT, Cybersécurité & Ingénierie Web",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      site: "@Landrykayoyo",
      creator: "@Landrykayoyo",
      title: defaultTitle,
      description: defaultDescription,
      images: [ogImage],
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const schemas = buildGlobalSchemas();

  return (
    <html lang="fr">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&family=Inter:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <script
          src="https://analytics.ahrefs.com/analytics.js"
          async
          data-key="dy7AI+FC4h3S3XcX41F1QQ"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schemas) }}
        />
      </head>
      <body className="min-h-screen overflow-x-clip bg-[var(--color-bg)] text-[var(--color-text-primary)] antialiased">
        {children}
        <NewsletterPopup />
      </body>
    </html>
  );
}
