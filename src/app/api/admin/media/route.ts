import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { stat } from "fs/promises";
import path from "path";
import { db } from "@/db";
import { articles, mediaAssets, projects, siteProfile } from "@/db/schema";
import { getAdminSession } from "@/lib/auth";
import { deleteMediaFile, uploadMediaFile } from "@/lib/storage";

const ALLOWED_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/svg+xml",
]);

const EXT_BY_MIME: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/svg+xml": ".svg",
};

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB

async function seedExistingMediaIfEmpty() {
  const existing = await db.select().from(mediaAssets).limit(1);
  if (existing.length > 0) return;

  const defaults = [
    { filename: "landry-portrait.jpg", url: "/images/landry-portrait.jpg", folder: "profil", altText: "Portrait de Landry Kayoyo" },
    { filename: "landry-hero.jpg", url: "/images/landry-hero.jpg", folder: "profil", altText: "Landry Kayoyo" },
    { filename: "landry-net-logo.jpg", url: "/images/landry-net-logo.jpg", folder: "profil", altText: "Logo Landry Net" },
    { filename: "systemes-reseaux.svg", url: "/images/services/systemes-reseaux.svg", folder: "services", altText: "Systèmes et réseaux" },
    { filename: "cybersecurite.jpg", url: "/images/services/cybersecurite.jpg", folder: "services", altText: "Cybersécurité et protection des données" },
    { filename: "developpement-web.svg", url: "/images/services/developpement-web.svg", folder: "services", altText: "Développement web" },
    { filename: "support-maintenance.jpg", url: "/images/services/support-maintenance.jpg", folder: "services", altText: "Support et maintenance" },
    { filename: "reseau-haute-disponibilite.jpg", url: "/images/projects/reseau-haute-disponibilite.jpg", folder: "projets", altText: "Réseau haute disponibilité" },
    { filename: "durcissement-sauvegarde.svg", url: "/images/projects/durcissement-sauvegarde.svg", folder: "projets", altText: "Durcissement et sauvegarde" },
    { filename: "portail-ticketing.svg", url: "/images/projects/portail-ticketing.svg", folder: "projets", altText: "Portail ticketing" },
    { filename: "cluster-virtualisation.jpg", url: "/images/projects/cluster-virtualisation.jpg", folder: "projets", altText: "Cluster de virtualisation" },
    { filename: "segmentation-reseau.jpg", url: "/images/articles/segmentation-reseau.jpg", folder: "articles", altText: "Segmentation réseau" },
    { filename: "regle-sauvegarde-321.svg", url: "/images/articles/regle-sauvegarde-321.svg", folder: "articles", altText: "Règle 3-2-1" },
    { filename: "postgresql-architecture.jpg", url: "/images/articles/postgresql-architecture.jpg", folder: "articles", altText: "Architecture PostgreSQL" },
  ];

  for (const item of defaults) {
    const abs = path.join(process.cwd(), "public", item.url.replace(/^\//, ""));
    let sizeBytes = 0;
    try {
      const info = await stat(abs);
      sizeBytes = info.size;
    } catch {
      continue;
    }
    const mimeType = item.filename.endsWith(".svg") ? "image/svg+xml" : "image/jpeg";
    await db
      .insert(mediaAssets)
      .values({ ...item, mimeType, sizeBytes })
      .onConflictDoNothing();
  }
}

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }

  await seedExistingMediaIfEmpty();
  const assets = await db
    .select()
    .from(mediaAssets)
    .orderBy(desc(mediaAssets.createdAt));

  return NextResponse.json({ media: assets });
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const folder = String(formData.get("folder") || "general")
      .replace(/[^a-z0-9-_]/gi, "")
      .toLowerCase() || "general";
    const altText = String(formData.get("altText") || "").trim();

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Aucun fichier reçu." }, { status: 400 });
    }

    if (!ALLOWED_MIME.has(file.type)) {
      return NextResponse.json(
        { error: "Format non supporté (JPG, PNG, WebP, GIF ou SVG uniquement)." },
        { status: 400 }
      );
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "Fichier trop volumineux (maximum 5 Mo)." },
        { status: 400 }
      );
    }

    const ext = EXT_BY_MIME[file.type] || ".jpg";
    const cleanBase = file.name
      .replace(/\.[^/.]+$/, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")
      .slice(0, 60) || "media";

    const uniqueName = `${cleanBase}-${Date.now()}${ext}`;
    const buffer = Buffer.from(await file.arrayBuffer());
    const { url } = await uploadMediaFile({
      buffer,
      filename: uniqueName,
      folder,
      mimeType: file.type,
    });
    const [created] = await db
      .insert(mediaAssets)
      .values({
        filename: uniqueName,
        url,
        mimeType: file.type,
        sizeBytes: file.size,
        altText: altText || cleanBase.replace(/-/g, " "),
        folder,
      })
      .returning();

    return NextResponse.json({ ok: true, media: created });
  } catch (err) {
    console.error("[API /admin/media POST]:", err);
    return NextResponse.json(
      { error: "Erreur lors de l'importation du fichier." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }

  const body = await request.json();
  const id = Number(body.id);
  if (!id) {
    return NextResponse.json({ error: "ID requis" }, { status: 400 });
  }

  const updates: Record<string, unknown> = {};
  if (typeof body.altText === "string") updates.altText = body.altText.trim();
  if (typeof body.caption === "string") updates.caption = body.caption.trim();
  if (typeof body.folder === "string") updates.folder = body.folder.trim();

  const [updated] = await db
    .update(mediaAssets)
    .set(updates)
    .where(eq(mediaAssets.id, id))
    .returning();

  return NextResponse.json({ ok: true, media: updated });
}

export async function DELETE(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = Number(searchParams.get("id"));
  const force = searchParams.get("force") === "true";

  if (!id) {
    return NextResponse.json({ error: "ID requis" }, { status: 400 });
  }

  const [asset] = await db
    .select()
    .from(mediaAssets)
    .where(eq(mediaAssets.id, id))
    .limit(1);

  if (!asset) {
    return NextResponse.json({ error: "Fichier introuvable" }, { status: 404 });
  }

  // Check references across articles, projects, services, and profile
  if (!force) {
    const [allArticles, allProjects, profiles] = await Promise.all([
      db.select({ id: articles.id, title: articles.title, coverImage: articles.coverImage, content: articles.content }).from(articles),
      db.select({ id: projects.id, title: projects.title, coverImage: projects.coverImage, gallery: projects.gallery, content: projects.content }).from(projects),
      db.select().from(siteProfile),
    ]);

    const usedBy: string[] = [];
    for (const a of allArticles) {
      if (a.coverImage === asset.url || a.content.includes(asset.url)) {
        usedBy.push(`Article : ${a.title}`);
      }
    }
    for (const p of allProjects) {
      if (
        p.coverImage === asset.url ||
        p.content.includes(asset.url) ||
        p.gallery.includes(asset.url)
      ) {
        usedBy.push(`Projet : ${p.title}`);
      }
    }
    for (const prof of profiles) {
      if (prof.heroImageUrl === asset.url || prof.portraitImageUrl === asset.url) {
        usedBy.push("Profil du site");
      }
    }

    if (usedBy.length > 0) {
      return NextResponse.json(
        {
          error: `Ce média est actuellement utilisé par : ${usedBy.slice(0, 3).join(", ")}.`,
          usedBy,
        },
        { status: 409 }
      );
    }
  }

  await db.delete(mediaAssets).where(eq(mediaAssets.id, id));
  await deleteMediaFile(asset.url);

  return NextResponse.json({ ok: true });
}
