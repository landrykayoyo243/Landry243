# Landry Net — Portfolio, Services IT & Plateforme Éditoriale

Site officiel et plateforme CMS de **Landry Kayoyo** (**Landry Net**), dédié à l'ingénierie réseaux & infrastructures critiques, à la cybersécurité opérationnelle et au développement d'applications web full-stack sur mesure.

🌐 **Production :** [https://landrynet.vercel.app](https://landrynet.vercel.app)

---

## Sommaire

1. [Fonctionnalités principales](#fonctionnalités-principales)
2. [Stack technique](#stack-technique)
3. [Architecture du projet](#architecture-du-projet)
4. [Schéma de base de données](#schéma-de-base-de-données)
5. [Installation et développement local](#installation-et-développement-local)
6. [Variables d'environnement](#variables-denvironnement)
7. [Scripts disponibles](#scripts-disponibles)
8. [Gestion des médias et optimisation](#gestion-des-médias-et-optimisation)
9. [Déploiement en production (Vercel & Supabase)](#déploiement-en-production-vercel--supabase)
10. [Sécurité](#sécurité)

---

## Fonctionnalités principales

### Site public
- **Accueil (`/`)** : Présentation du positionnement, domaines d'expertise, aperçu des réalisations phares, articles récents et appel à l'action.
- **À propos (`/a-propos`)** : Parcours, méthodologie d'intervention et domaines d'accompagnement.
- **Services (`/services` & `/services/[slug]`)** : Catalogue structuré des prestations (Infrastructures & Réseaux, Cybersécurité & Audit, Applications Web & SaaS, Continuité & Sauvegardes).
- **Réalisations (`/projets` & `/projets/[slug]`)** : Études de cas détaillées avec contexte, défis techniques, architecture déployée, résultats mesurables et liens externes.
- **Blog (`/blog` & `/blog/[slug]`)** : Articles techniques éditoriaux avec temps de lecture, partage, mise en page éditoriale soignée et contenu structuré.
- **Contact (`/contact`)** : Formulaire de demande de devis / audit avec enregistrement en base de données et notification e-mail SMTP.
- **Désabonnement Newsletter (`/desabonnement`)** : Page dédiée pour gérer la désinscription en un clic via jeton unique.

### Espace d'administration (`/admin`)
- **Authentification sécurisée (`/admin/login`)** : Session signée HMAC-SHA256 stockée en cookie `HttpOnly` + mots de passe hachés avec `bcryptjs`, et changement de mot de passe intégré.
- **Gestion des réalisations & articles** : Création, édition, publication, mise en avant (`featured`) et suppression avec éditeur riche **TipTap** (titres, listes, tableaux, liens, alignement, images).
- **Médiathèque intégrée** : Upload direct vers **Supabase Storage** en production (ou stockage local en développement), compression et redimensionnement automatique côté client avant envoi.
- **Messages de contact** : Suivi des demandes entrantes (`new`, `read`, `archived`).
- **Module Newsletter complet** :
  - Gestion des abonnés (`active` / `unsubscribed`), source d'inscription et suivi d'activité.
  - Création de campagnes avec éditeur riche, prise en charge de la variable dynamique `@user` pour personnaliser l'accueil.
  - Envoi immédiat ou planifié, suivi individuel par destinataire (`newsletter_delivery_logs`) et tâche Cron quotidienne (`/api/cron/newsletter`).
- **Paramètres du site & profil** : Mise à jour dynamique des coordonnées, réseaux sociaux, disponibilité et métadonnées depuis l'interface.

---

## Stack technique

- **Framework** : Next.js (App Router, React, TypeScript)
- **Styles & UI** : Tailwind CSS, Lucide Icons, polices Google (`Inter`, `Newsreader`)
- **Base de données** : PostgreSQL avec **Drizzle ORM** (`postgres` driver, Transaction Pooler Supabase compatible Serverless)
- **Stockage Médias** : Supabase Storage (bucket public `media`) avec repli local (`public/uploads/`) en développement
- **Éditeur riche** : TipTap (`@tiptap/react`, tables, images, liens, soulignement, alignement) + `sanitize-html`
- **E-mails** : Nodemailer (SMTP)
- **Hébergement & CI** : Vercel + Supabase

---

## Architecture du projet

```text
├── public/
│   ├── images/                  # Visuels statiques (portrait, hero, couvertures projets & articles)
│   └── uploads/                 # Uploads locaux uniquement (ignoré par Git)
├── scripts/
│   └── vercel-build.mjs         # Synchronisation schéma DB + vérification bucket Storage + next build
├── src/
│   ├── app/
│   │   ├── a-propos/            # Page À propos
│   │   ├── acces-refuse/        # Page d'accès refusé
│   │   ├── admin/               # Tableau de bord CMS et page de connexion
│   │   ├── api/                 # Routes API publiques, admin, auth, santé et cron
│   │   ├── blog/                # Liste et détail des articles
│   │   ├── contact/             # Formulaire de contact
│   │   ├── desabonnement/       # Désinscription newsletter
│   │   ├── projets/             # Liste et détail des réalisations
│   │   ├── services/            # Catalogue et détail des services
│   │   ├── layout.tsx           # Layout global, métadonnées SEO et OpenGraph
│   │   ├── page.tsx             # Page d'accueil
│   │   ├── robots.ts            # Génération dynamique de robots.txt
│   │   └── sitemap.ts           # Sitemap XML dynamique (pages, projets, articles, services)
│   ├── components/
│   │   ├── cms/                 # Composants d'administration et module newsletter
│   │   └── ui/                  # Composants d'interface réutilisables
│   ├── data/                    # Données statiques de référence (services, profil fallback)
│   ├── db/
│   │   ├── index.ts             # Connexion PostgreSQL (optimisée pour Supabase Transaction Pooler)
│   │   ├── schema.ts            # Définition des tables Drizzle ORM
│   │   ├── seed.ts              # Initialisation complète de la base
│   │   ├── migrate-real-projects.ts  # Migration des réalisations réelles + médias
│   │   ├── migrate-real-articles.ts  # Migration des articles réels + médias
│   │   └── migrate-supabase.ts  # Création/vérification du bucket Supabase Storage
│   └── lib/                     # Auth, client image optimizer, mailer, storage, SEO, sanitation
├── drizzle.config.ts            # Configuration Drizzle Kit
├── next.config.ts               # Configuration Next.js (images distantes, redirections 301)
└── vercel.json                  # Build command personnalisée et Cron quotidien newsletter
```

---

## Schéma de base de données

Défini dans [`src/db/schema.ts`](src/db/schema.ts) avec **10 tables PostgreSQL** :

| Table | Rôle |
| --- | --- |
| `admin_users` | Comptes administrateurs (e-mail, nom, mot de passe haché bcrypt) |
| `site_profile` | Identité, bio, coordonnées, liens sociaux et visuels principaux |
| `site_settings` | Paramètres dynamiques du site et de la newsletter |
| `projects` | Réalisations publiées (slug, catégorie, client, résumé, contenu, métriques, stack, URL) |
| `articles` | Articles de blog (slug, catégorie, extrait, contenu, temps de lecture, couverture) |
| `media_assets` | Catalogue des médias uploadés ou migrés |
| `contact_messages` | Messages reçus via le formulaire `/contact` |
| `newsletter_subscribers` | Abonnés à la newsletter, statut et jeton de désabonnement |
| `newsletter_campaigns` | Campagnes e-mail (brouillons, planifiées, envoyées) |
| `newsletter_delivery_logs` | Journal d'envoi individuel par abonné et campagne |

---

## Installation et développement local

### Prérequis
- **Node.js** 20+
- **PostgreSQL** (instance locale ou Supabase)

### Étapes
1. **Cloner le dépôt et installer les dépendances :**
   ```bash
   git clone https://github.com/landrykayoyo243/Landry243.git
   cd Landry243
   npm install
   ```

2. **Configurer les variables d'environnement :**
   Copier `.env.example` vers `.env` et renseigner les accès PostgreSQL locaux, secrets et paramètres SMTP.

3. **Pousser le schéma et initialiser les données :**
   ```bash
   npm run db:setup
   ```

4. **Lancer le serveur de développement :**
   ```bash
   npm run dev
   ```
   Le site est accessible sur `http://localhost:3000` et l'administration sur `http://localhost:3000/admin`.

---

## Variables d'environnement

Les modèles complets sont fournis dans [`.env.example`](.env.example) (local) et [`.env.production.example`](.env.production.example) (production).

| Variable | Description |
| --- | --- |
| `SITE_URL` | URL canonique du site sans slash final (ex. `https://landrynet.vercel.app`) |
| `DATABASE_URL` | Chaîne de connexion PostgreSQL (en prod, le port `:5432` Supabase est basculé automatiquement vers `:6543` Transaction Pooler dans `src/db/index.ts`) |
| `SUPABASE_URL` | URL du projet Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | Clé serveur Supabase (utilisée uniquement côté serveur pour Storage) |
| `SUPABASE_STORAGE_BUCKET` | Nom du bucket public (par défaut `media`) |
| `ADMIN_EMAIL` | E-mail du compte administrateur initial |
| `ADMIN_PASSWORD` | Mot de passe initial du compte administrateur |
| `AUTH_SECRET` | Secret HMAC (64 caractères recommandés) pour signer les sessions admin |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM` | Configuration SMTP pour l'envoi des notifications de contact et des campagnes newsletter |
| `CONTACT_EMAIL` | Adresse de réception des messages du formulaire de contact |
| `CRON_SECRET` | Jeton Bearer protégeant `/api/cron/newsletter` |

---

## Scripts disponibles

| Commande | Action |
| --- | --- |
| `npm run dev` | Démarre le serveur Next.js en développement |
| `npm run build` | Compile l'application Next.js pour la production |
| `npm run start` | Démarre le build de production |
| `npm run lint` | Vérifie la qualité du code avec Next Lint |
| `npm run db:push` | Applique le schéma Drizzle sur la base locale (`.env`) |
| `npm run db:seed` | Initialise les données de base et les contenus réels en local |
| `npm run db:setup` | Exécute `db:push` puis `db:seed` en local |
| `npm run db:push:prod` | Applique le schéma Drizzle sur la base de production (`.env.production`) |
| `npm run db:bucket:prod` | Crée/vérifie le bucket Supabase Storage en production |
| `npm run db:seed:prod` | Exécute le seed complet en production |
| `npm run db:setup:prod` | Exécute `db:push:prod`, `db:bucket:prod` et `db:seed:prod` |
| `npm run db:projects:local` | Remplace et migre les réalisations réelles en local |
| `npm run db:projects:prod` | Remplace et migre les réalisations réelles et leurs médias en production |
| `npm run db:articles:local` | Remplace et migre les articles réels en local |
| `npm run db:articles:prod` | Remplace et migre les articles réels et leurs médias en production |

---

## Gestion des médias et optimisation

- **Compression automatique côté client (`src/lib/client-image-optimizer.ts`)** : Tout visuel envoyé depuis l'administration (`/admin`) est redimensionné (max 1600 px) et compressé en **WebP** avant l'upload afin de limiter le poids réseau tout en conservant la netteté.
- **Stockage hybride (`src/lib/storage.ts`)** :
  - Si `SUPABASE_URL` et `SUPABASE_SERVICE_ROLE_KEY` sont configurés, les fichiers sont envoyés vers le bucket public Supabase Storage.
  - Sinon, ils sont stockés localement dans `public/uploads/` (dossier exclu du suivi Git via `.gitignore`).

---

## Déploiement en production (Vercel & Supabase)

1. Configurer toutes les variables de [`.env.production.example`](.env.production.example) dans **Vercel > Project Settings > Environment Variables**.
2. Lors de chaque déploiement, `vercel.json` exécute `node scripts/vercel-build.mjs`, qui :
   - met à jour les colonnes newsletter et pousse le schéma Drizzle (`drizzle-kit push --force`),
   - vérifie ou crée le bucket public Supabase Storage (`media`),
   - lance `next build`.
3. Le Cron Vercel (`0 8 * * *` dans `vercel.json`) déclenche `/api/cron/newsletter` chaque jour à 08h00 UTC pour traiter les campagnes planifiées.

---

## Sécurité

- Aucun fichier `.env`, `.env.production` ni le dossier `public/uploads/` n'est suivi par Git (`.gitignore`).
- Les routes `/api/admin/*` vérifient systématiquement la session signée avant toute lecture ou écriture.
- Les contenus HTML issus de l'éditeur riche sont assainis via `sanitize-html` (`src/lib/sanitize.ts`) avant affichage.
- Les connexions PostgreSQL en production utilisent SSL (`ssl: "require"`) et désactivent les requêtes préparées (`prepare: false`) pour une compatibilité stricte avec le Transaction Pooler de Supabase.
