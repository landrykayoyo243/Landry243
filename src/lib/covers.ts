const PROJECT_COVERS_BY_SLUG: Record<string, string> = {
  "segmentation-reseau-haute-disponibilite-inpp":
    "/images/projects/reseau-haute-disponibilite.jpg",
  "audit-securite-durcissement-xsecurity":
    "/images/projects/durcissement-sauvegarde.png",
  "plateforme-gestion-interventions-postgresql":
    "/images/projects/portail-ticketing.png",
  "virtualisation-cluster-prive-pme":
    "/images/projects/cluster-virtualisation.jpg",
};

const PROJECT_COVERS_BY_CATEGORY: Record<string, string> = {
  Infrastructures: "/images/projects/reseau-haute-disponibilite.jpg",
  Cybersécurité: "/images/projects/durcissement-sauvegarde.png",
  "Ingénierie Web": "/images/projects/portail-ticketing.png",
};

const ARTICLE_COVERS_BY_SLUG: Record<string, string> = {
  "architecture-reseau-segmentee-pme-rdc":
    "/images/articles/segmentation-reseau.jpg",
  "regle-3-2-1-sauvegardes-entreprises":
    "/images/articles/regle-sauvegarde-321.png",
  "postgresql-coeur-applications-metier":
    "/images/articles/postgresql-architecture.jpg",
};

const ARTICLE_COVERS_BY_CATEGORY: Record<string, string> = {
  "Réseaux & Sécurité": "/images/articles/segmentation-reseau.jpg",
  Continuité: "/images/articles/regle-sauvegarde-321.png",
  "Ingénierie Web": "/images/articles/postgresql-architecture.jpg",
};

export const DEFAULT_COVER_IMAGE = "/images/covers/default-cover.png";

export function resolveProjectCover(
  slug: string,
  category?: string,
  coverImage?: string | null
): string {
  if (coverImage && coverImage.trim().length > 0) {
    return coverImage;
  }
  return (
    PROJECT_COVERS_BY_SLUG[slug] ||
    (category ? PROJECT_COVERS_BY_CATEGORY[category] : undefined) ||
    DEFAULT_COVER_IMAGE
  );
}

export function resolveArticleCover(
  slug: string,
  category?: string,
  coverImage?: string | null
): string {
  if (coverImage && coverImage.trim().length > 0) {
    return coverImage;
  }
  return (
    ARTICLE_COVERS_BY_SLUG[slug] ||
    (category ? ARTICLE_COVERS_BY_CATEGORY[category] : undefined) ||
    DEFAULT_COVER_IMAGE
  );
}
