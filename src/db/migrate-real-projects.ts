import { readFile } from "fs/promises";
import path from "path";
import { db } from "./index";
import { mediaAssets, projects } from "./schema";
import { isSupabaseStorageEnabled, uploadMediaFile } from "../lib/storage";

export const REAL_PROJECTS_DATA = [
  {
    slug: "marketnet-boutique-en-ligne-whatsapp",
    title: "MarketNet — Boutiques en ligne & commandes WhatsApp",
    client: "MarketNet (RDC)",
    category: "Ingénierie Web",
    year: "2026",
    summary:
      "Plateforme SaaS permettant aux commerçants de créer gratuitement leur boutique en ligne en 5 minutes, d'afficher leurs prix en dollars ($) et en francs congolais (FC) et de recevoir des commandes structurées directement sur WhatsApp, sans commission.",
    content: `<h2>Contexte &amp; Problématique</h2>
<p>De nombreux commerçants locaux (mode, électronique, beauté, restauration, commerce général) publient leurs produits dans des statuts ou des discussions privées. Les clients doivent sans cesse redemander les prix, la disponibilité ou calculer le taux de change, ce qui ralentit les ventes et multiplie les malentendus.</p>

<h2>Approche &amp; Solution</h2>
<p><strong>MarketNet</strong> simplifie le commerce en ligne sans imposer de paiement par carte bancaire ni d'intermédiaire :</p>
<ul>
  <li><strong>Création rapide en 5 minutes</strong> : le commerçant crée sa vitrine depuis son smartphone, ajoute ses produits, photos, variantes et disponibilités.</li>
  <li><strong>Double devise automatique ($ et FC)</strong> : affichage des prix en dollars américains et en francs congolais selon le taux de change choisi par la boutique.</li>
  <li><strong>Panier structuré vers WhatsApp</strong> : le client compose son panier sur le lien de la boutique et envoie un récapitulatif clair (articles, quantités, total en $ et FC) directement sur le WhatsApp du vendeur.</li>
  <li><strong>Zéro commission</strong> : 0 % de commission sur les ventes ; les commerçants gardent le contrôle total de leurs revenus et peuvent évoluer vers une formule Pro illimitée avec statistiques et badge vérifié.</li>
</ul>

<h2>Architecture &amp; Mise en œuvre</h2>
<p>L'application a été conçue en approche <em>mobile-first</em> pour offrir une expérience fluide sur smartphone aussi bien pour la gestion du catalogue que pour la prise de commande client, avec un lien unique partageable sur WhatsApp, Instagram, Facebook et TikTok.</p>`,
    challenge:
      "Centraliser les catalogues produits des commerçants locaux et structurer la prise de commande sans imposer de carte bancaire ni de commission.",
    solution:
      "Plateforme SaaS mobile-first avec vitrine en ligne, gestion double devise ($ / FC) et envoi automatique de paniers détaillés vers WhatsApp.",
    impact:
      "Mise en ligne d'une boutique en 5 minutes, 0 % de commission sur les ventes et commandes claires prêtes à livrer.",
    techStack: ["TypeScript", "React", "Next.js", "PostgreSQL", "WhatsApp API"],
    gallery: [],
    coverLocalPath: "public/images/projects/marketnet-cover.jpg",
    coverFilename: "marketnet-cover.jpg",
    coverAlt: "Interface de boutique en ligne et commande WhatsApp MarketNet",
    liveUrl: "https://appmarketnet.vercel.app/",
    status: "published",
    seoTitle: "MarketNet — Boutiques en ligne & commandes WhatsApp | Landry Net",
    seoDescription:
      "Conception de MarketNet : plateforme SaaS de création de boutiques en ligne avec double devise ($ et FC) et commandes directes sur WhatsApp pour les commerçants.",
    featured: true,
    published: true,
    sortOrder: 1,
  },
  {
    slug: "paylix-gestion-financiere-scolaire",
    title: "Paylix — Plateforme de Gestion Financière Scolaire",
    client: "Paylix (Établissements scolaires)",
    category: "Ingénierie Web",
    year: "2026",
    summary:
      "Plateforme web de gestion financière scolaire permettant aux établissements d'enregistrer, tracer et sécuriser les paiements des frais scolaires tout en offrant aux parents un portail clair avec historique et reçus en temps réel.",
    content: `<h2>Contexte &amp; Problématique</h2>
<p>Dans de nombreux établissements scolaires, le suivi des frais repose encore sur des carnets papier, des reçus isolés ou des fichiers Excel dispersés. Retrouver l'historique d'un élève prend du temps et les parents découvrent souvent les soldes restants trop tard, à l'approche des examens.</p>

<h2>Approche &amp; Solution</h2>
<p><strong>Paylix</strong> centralise l'ensemble du circuit financier scolaire dans une plateforme unique et traçable :</p>
<ul>
  <li><strong>Espace Comptable</strong> : recherche rapide par classe ou par élève, enregistrement précis des encaissements, suivi journalier et génération automatique des reçus.</li>
  <li><strong>Espace Directeur</strong> : supervision globale des revenus, créances et activités financières de l'établissement grâce à des rapports clairs.</li>
  <li><strong>Portail Parent</strong> : consultation en temps réel de la situation financière de chaque enfant (montants dus, payés et restants) et téléchargement des reçus depuis un téléphone.</li>
  <li><strong>Multi-établissements &amp; Traçabilité</strong> : gestion centralisée de plusieurs écoles avec contrôle des droits d'accès et journalisation de chaque opération.</li>
</ul>

<h2>Architecture &amp; Mise en œuvre</h2>
<p>Développée avec Next.js et PostgreSQL, la plateforme garantit l'intégrité des écritures financières, une recherche instantanée et une accessibilité complète sur ordinateur comme sur mobile.</p>`,
    challenge:
      "Remplacer les registres papier et fichiers Excel dispersés par un suivi financier scolaire fiable, auditable et transparent pour les parents.",
    solution:
      "Plateforme web multi-rôles (Directeur, Comptable, Parent, Administrateur) avec génération automatique de reçus et mise à jour instantanée des soldes.",
    impact:
      "Traçabilité complète de chaque encaissement, réduction des erreurs de caisse et transparence immédiate pour les familles.",
    techStack: ["Next.js", "TypeScript", "PostgreSQL", "Tailwind CSS"],
    gallery: [],
    coverLocalPath: "public/images/projects/paylix-cover.jpg",
    coverFilename: "paylix-cover.jpg",
    coverAlt: "Tableau de bord financier scolaire et reçu numérique Paylix",
    liveUrl: "https://paylix-gamma.vercel.app/",
    status: "published",
    seoTitle: "Paylix — Gestion Financière Scolaire | Landry Net",
    seoDescription:
      "Étude de cas Paylix : plateforme de suivi des paiements scolaires, reçus numériques et portail parents pour les établissements.",
    featured: true,
    published: true,
    sortOrder: 2,
  },
];

async function resolveCoverUrl(
  localRelPath: string,
  filename: string,
  altText: string
): Promise<string> {
  const absPath = path.join(process.cwd(), localRelPath);
  const buffer = await readFile(absPath);
  const fallbackUrl = `/${localRelPath.replace(/^public\//, "")}`;

  let finalUrl = fallbackUrl;
  if (isSupabaseStorageEnabled()) {
    const uploaded = await uploadMediaFile({
      buffer,
      filename,
      folder: "projects",
      mimeType: "image/jpeg",
    });
    finalUrl = uploaded.url;
  }

  await db
    .insert(mediaAssets)
    .values({
      filename,
      url: finalUrl,
      mimeType: "image/jpeg",
      sizeBytes: buffer.byteLength,
      altText,
      folder: "projects",
    })
    .onConflictDoNothing();

  return finalUrl;
}

export async function migrateRealProjects() {
  console.log("▶ Suppression des anciennes réalisations...");
  await db.delete(projects);

  for (const item of REAL_PROJECTS_DATA) {
    const coverUrl = await resolveCoverUrl(
      item.coverLocalPath,
      item.coverFilename,
      item.coverAlt
    );

    await db.insert(projects).values({
      slug: item.slug,
      title: item.title,
      client: item.client,
      category: item.category,
      year: item.year,
      summary: item.summary,
      content: item.content,
      challenge: item.challenge,
      solution: item.solution,
      impact: item.impact,
      techStack: item.techStack,
      gallery: item.gallery,
      coverImage: coverUrl,
      coverAlt: item.coverAlt,
      liveUrl: item.liveUrl,
      status: item.status,
      seoTitle: item.seoTitle,
      seoDescription: item.seoDescription,
      ogImage: coverUrl,
      featured: item.featured,
      published: item.published,
      sortOrder: item.sortOrder,
    });

    console.log(`✓ Réalisation migrée : ${item.title} (${coverUrl})`);
  }
}

if (require.main === module) {
  migrateRealProjects()
    .then(() => {
      console.log("✅ Migration des réalisations réelles terminée.");
      process.exit(0);
    })
    .catch((err) => {
      console.error("❌ Erreur migration réalisations:", err);
      process.exit(1);
    });
}
