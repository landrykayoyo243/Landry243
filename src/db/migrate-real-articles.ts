import { readFile } from "fs/promises";
import path from "path";
import { db } from "./index";
import { articles, mediaAssets } from "./schema";
import { isSupabaseStorageEnabled, uploadMediaFile } from "../lib/storage";

export const REAL_ARTICLES_DATA = [
  {
    slug: "architecture-zero-trust-segmentation-vlan-entreprise",
    title:
      "Architecture Zero Trust : pourquoi la segmentation réseau est devenue indispensable",
    category: "Cybersécurité",
    tags: ["Zero Trust", "VLAN", "Pare-feu", "ANSSI", "Réseaux"],
    excerpt:
      "Un réseau d'entreprise plat laisse un attaquant circuler librement dès le premier poste compromis. Voici comment structurer vos VLANs, pare-feux et accès selon le principe du moindre privilège.",
    readTime: "6 min",
    coverLocalPath: "public/images/articles/zero-trust-reseau.jpg",
    coverFilename: "zero-trust-reseau.jpg",
    coverAlt:
      "Illustration d'une architecture réseau segmentée en VLANs protégée par un pare-feu Zero Trust",
    seoTitle:
      "Architecture Zero Trust et segmentation réseau en entreprise | Landry Net",
    seoDescription:
      "Guide pratique sur la segmentation VLAN, le cloisonnement des flux et l'approche Zero Trust (NIST SP 800-207 / ANSSI) pour sécuriser les infrastructures d'entreprise.",
    featured: true,
    content: `<h2>Le mythe du réseau interne « de confiance »</h2>
<p>Pendant des années, la sécurité informatique reposait sur un modèle périmétrique simple : un pare-feu à l'entrée pour bloquer l'extérieur, et une confiance quasi totale à l'intérieur du réseau local (LAN). Ce modèle ne résiste plus aux réalités actuelles : télétravail, équipements mobiles, services cloud et ransomwares capables de se propager latéralement en quelques secondes.</p>
<p>Dans un réseau plat sans cloisonnement, il suffit qu'un seul poste utilisateur ouvre une pièce jointe piégée pour que l'attaquant scanne les serveurs de fichiers, les caméras IP, les imprimantes ou les contrôleurs de domaine.</p>

<h2>Les trois piliers de l'approche Zero Trust</h2>
<p>Formalisé notamment par le standard <a href="https://csrc.nist.gov/publications/detail/sp/800-207/final" target="_blank" rel="noopener noreferrer">NIST SP 800-207 (Zero Trust Architecture)</a>, le modèle Zero Trust repose sur une règle claire : <strong>ne jamais faire confiance par défaut, toujours vérifier</strong>.</p>
<ul>
  <li><strong>Vérification explicite</strong> : chaque utilisateur, appareil et session doit être authentifié et autorisé, qu'il soit dans les locaux ou connecté à distance via VPN.</li>
  <li><strong>Principe du moindre privilège</strong> : un poste comptable n'a aucune raison technique de communiquer en SSH ou RDP avec un serveur d'infrastructure ou le réseau invité.</li>
  <li><strong>Cloisonnement par défaut</strong> : partir du principe qu'une zone peut être compromise et limiter l'impact grâce à la micro-segmentation.</li>
</ul>

<h2>Plan de segmentation VLAN recommandé pour une PME</h2>
<p>Avant même d'acheter des outils complexes, une architecture réseau saine s'appuie sur une séparation logique claire en <strong>VLANs (IEEE 802.1Q)</strong> filtrés par le pare-feu central :</p>
<h3>1. Zone Utilisateurs &amp; Postes métiers</h3>
<p>Regroupe les ordinateurs des collaborateurs. Ces postes n'ont accès qu'aux services strictement nécessaires (applications web internes, DNS, partage de fichiers autorisé) et jamais aux interfaces d'administration des équipements réseau.</p>
<h3>2. Zone Serveurs &amp; Bases de données</h3>
<p>Isole les serveurs d'applications, contrôleurs de domaine et bases de données PostgreSQL. Les flux entrants sont filtrés port par port et journalisés.</p>
<h3>3. Zone Administration (Out-of-Band)</h3>
<p>Réservée uniquement aux administrateurs systèmes pour accéder aux hyperviseurs (Proxmox/VMware), commutateurs et pare-feux, idéalement derrière un VPN sécurisé (WireGuard ou IPSec) avec authentification multifacteur (MFA).</p>
<h3>4. Zone Invités &amp; IoT</h3>
<p>Sépare totalement le Wi-Fi visiteurs, la téléphonie IP et la vidéosurveillance. Aucun équipement de cette zone ne doit pouvoir initier une connexion vers le réseau interne.</p>

<blockquote><p>Une bonne segmentation ne ralentit pas le travail des équipes : elle empêche simplement qu'un incident isolé ne devienne une panne générale de l'entreprise.</p></blockquote>

<h2>Par où commencer concrètement ?</h2>
<p>Pour amorcer la transition sans interrompre la production, suivez les recommandations de l'<a href="https://cyber.gouv.fr/publications" target="_blank" rel="noopener noreferrer">ANSSI sur l'administration sécurisée des systèmes d'information</a> :</p>
<ul>
  <li>Cartographiez les flux réels entre vos postes et vos serveurs avant de poser les règles de blocage.</li>
  <li>Séparez immédiatement le Wi-Fi invité et l'administration des équipements.</li>
  <li>Activez la journalisation centralisée des refus pare-feu pour repérer rapidement les comportements anormaux.</li>
</ul>`,
  },
  {
    slug: "strategie-sauvegarde-32110-resilience-ransomware",
    title:
      "Sauvegarde 3-2-1-1-0 : concevoir une véritable résilience face aux ransomwares",
    category: "Infrastructures",
    tags: ["Sauvegarde", "3-2-1-1-0", "Ransomware", "PRA", "Continuité"],
    excerpt:
      "Avoir un disque externe ou une copie dans le même serveur ne suffit plus. Découvrez l'architecture 3-2-1-1-0, l'immuabilité et les tests de restauration pour garantir votre reprise d'activité.",
    readTime: "5 min",
    coverLocalPath: "public/images/articles/sauvegarde-resiliente.jpg",
    coverFilename: "sauvegarde-resiliente.jpg",
    coverAlt:
      "Schéma éditorial d'une stratégie de sauvegarde immuable 3-2-1-1-0",
    seoTitle:
      "Stratégie de sauvegarde 3-2-1-1-0 et protection ransomware | Landry Net",
    seoDescription:
      "Comment appliquer la règle de sauvegarde 3-2-1-1-0 avec copies immuables, stockage hors site et tests de restauration réguliers.",
    featured: true,
    content: `<h2>Pourquoi la sauvegarde classique échoue face aux attaques modernes</h2>
<p>Lors d'une attaque par rançongiciel (ransomware), l'objectif premier des attaquants n'est plus seulement de chiffrer vos fichiers de production : ils ciblent d'abord vos <strong>dossiers partagés de sauvegarde</strong>, vos snapshots locaux et vos disques branchés en permanence.</p>
<p>Une sauvegarde reliée au même réseau et accessible avec les mêmes identifiants administrateur que la production disparaît en même temps que les serveurs principaux.</p>

<h2>De la règle 3-2-1 à la règle 3-2-1-1-0</h2>
<p>Pour répondre à cette menace, les référentiels de cybersécurité (dont les guides de l'<a href="https://www.cisa.gov/stopransomware" target="_blank" rel="noopener noreferrer">initiative CISA StopRansomware</a>) recommandent désormais d'étendre la règle 3-2-1 vers le modèle <strong>3-2-1-1-0</strong> :</p>
<ul>
  <li><strong>3 copies</strong> de vos données critiques (la production + 2 sauvegardes distinctes).</li>
  <li><strong>2 supports différents</strong> (par exemple un serveur NAS dédié et un stockage objet distant).</li>
  <li><strong>1 copie hors site</strong>, physiquement et logiquement isolée du bâtiment principal pour résister à un incendie, un vol ou une panne majeure.</li>
  <li><strong>1 copie immuable ou hors ligne (Air-Gapped)</strong> : impossible à modifier ou supprimer pendant une durée définie (<em>WORM — Write Once, Read Many</em>), même par un compte administrateur compromis.</li>
  <li><strong>0 erreur lors des tests de restauration</strong> : une sauvegarde non testée reste une simple supposition.</li>
</ul>

<h2>Définir deux indicateurs clés : RPO et RTO</h2>
<p>Toute politique de sauvegarde doit être alignée sur les besoins métiers de l'organisation grâce à deux mesures simples :</p>
<h3>RPO (Recovery Point Objective)</h3>
<p>C'est la quantité maximale de données qu'une entreprise accepte de perdre en cas d'incident. Un RPO de 24 heures impose au minimum une sauvegarde quotidienne ; une base financière critique exigera souvent une réplication horaire ou continue.</p>
<h3>RTO (Recovery Time Objective)</h3>
<p>C'est le délai maximal acceptable pour remettre les services en ligne. Un serveur virtualisé sur Proxmox avec snapshots ZFS répliqués permet un RTO de quelques minutes, là où une restauration depuis un disque lent peut prendre une journée entière.</p>

<blockquote><p>Ne mesurez jamais la qualité d'une sauvegarde au volume de gigaoctets copiés, mais au temps réel nécessaire pour redémarrer votre activité à blanc.</p></blockquote>

<h2>Checklist mensuelle de vérification</h2>
<ul>
  <li>Planifier chaque mois un exercice de restauration sur une machine de test isolée (base PostgreSQL, fichiers critiques, machine virtuelle).</li>
  <li>Vérifier l'isolation des identifiants : le serveur de sauvegarde ne doit jamais être joint au même domaine Active Directory que les postes utilisateurs.</li>
  <li>Contrôler les alertes d'échec par e-mail pour intervenir le jour même en cas de tâche interrompue.</li>
</ul>`,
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
      folder: "articles",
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
      folder: "articles",
    })
    .onConflictDoNothing();

  return finalUrl;
}

export async function migrateRealArticles() {
  console.log("▶ Suppression des anciens articles de test...");
  await db.delete(articles);

  const now = new Date();
  for (let i = 0; i < REAL_ARTICLES_DATA.length; i++) {
    const item = REAL_ARTICLES_DATA[i];
    const coverUrl = await resolveCoverUrl(
      item.coverLocalPath,
      item.coverFilename,
      item.coverAlt
    );

    const publishedAt = new Date(now.getTime() - i * 3 * 24 * 60 * 60 * 1000);

    await db.insert(articles).values({
      slug: item.slug,
      title: item.title,
      category: item.category,
      tags: item.tags,
      excerpt: item.excerpt,
      content: item.content,
      readTime: item.readTime,
      coverImage: coverUrl,
      coverAlt: item.coverAlt,
      status: "published",
      seoTitle: item.seoTitle,
      seoDescription: item.seoDescription,
      ogImage: coverUrl,
      featured: item.featured,
      published: true,
      publishedAt,
    });

    console.log(`✓ Article migré : ${item.title} (${coverUrl})`);
  }
}

if (require.main === module) {
  migrateRealArticles()
    .then(() => {
      console.log("✅ Migration des articles réels terminée.");
      process.exit(0);
    })
    .catch((err) => {
      console.error("❌ Erreur migration articles:", err);
      process.exit(1);
    });
}
