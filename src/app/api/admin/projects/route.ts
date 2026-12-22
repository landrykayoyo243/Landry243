import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { projects } from "@/db/schema";
import { getAdminSession } from "@/lib/auth";
import { sanitizeRichHtml, slugify } from "@/lib/sanitize";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }
  const rows = await db
    .select()
    .from(projects)
    .orderBy(asc(projects.sortOrder), desc(projects.createdAt));
  return NextResponse.json({ projects: rows });
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }

  try {
    const body = await request.json();

    if (body.action === "duplicate" && body.id) {
      const [source] = await db
        .select()
        .from(projects)
        .where(eq(projects.id, Number(body.id)))
        .limit(1);

      if (!source) {
        return NextResponse.json({ error: "Projet introuvable" }, { status: 404 });
      }

      const [copy] = await db
        .insert(projects)
        .values({
          slug: `${source.slug}-copie-${Date.now().toString().slice(-4)}`,
          title: `${source.title} (Copie)`,
          client: source.client,
          category: source.category,
          year: source.year,
          summary: source.summary,
          content: source.content,
          challenge: source.challenge,
          solution: source.solution,
          impact: source.impact,
          techStack: source.techStack,
          gallery: source.gallery,
          coverImage: source.coverImage,
          coverAlt: source.coverAlt,
          liveUrl: source.liveUrl,
          status: "draft",
          seoTitle: source.seoTitle,
          seoDescription: source.seoDescription,
          ogImage: source.ogImage,
          featured: false,
          published: false,
          sortOrder: source.sortOrder,
        })
        .returning();

      revalidateTag("projects");
      return NextResponse.json({ ok: true, project: copy });
    }

    const title = String(body.title || "").trim();
    if (!title) {
      return NextResponse.json({ error: "Le titre est requis." }, { status: 400 });
    }

    const baseSlug = slugify(body.slug || title) || "projet";
    const slug = `${baseSlug}-${Date.now().toString().slice(-4)}`;
    const status = body.status === "draft" || body.published === false ? "draft" : "published";

    const [created] = await db
      .insert(projects)
      .values({
        slug,
        title,
        client: String(body.client || "Client confidentiel").trim(),
        category: String(body.category || "Infrastructures").trim(),
        year: String(body.year || new Date().getFullYear()).trim(),
        summary: String(body.summary || "").trim(),
        content: sanitizeRichHtml(String(body.content || "")),
        challenge: String(body.challenge || body.summary || "").trim(),
        solution: String(body.solution || body.summary || "").trim(),
        impact: String(body.impact || "").trim(),
        techStack: Array.isArray(body.techStack) ? body.techStack : [],
        gallery: Array.isArray(body.gallery) ? body.gallery : [],
        coverImage: body.coverImage || null,
        coverAlt: body.coverAlt || null,
        liveUrl: body.liveUrl || null,
        status,
        seoTitle: body.seoTitle || null,
        seoDescription: body.seoDescription || null,
        ogImage: body.ogImage || null,
        featured: Boolean(body.featured),
        published: status === "published",
        sortOrder: Number(body.sortOrder || 0),
        updatedAt: new Date(),
      })
      .returning();

    revalidateTag("projects");
    return NextResponse.json({ ok: true, project: created });
  } catch (err) {
    console.error("[API /admin/projects POST]:", err);
    return NextResponse.json(
      { error: "Erreur lors de la création du projet." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const id = Number(body.id);
    if (!id) {
      return NextResponse.json({ error: "ID requis" }, { status: 400 });
    }

    const updates: Record<string, unknown> = { updatedAt: new Date() };
    if (typeof body.title === "string") updates.title = body.title.trim();
    if (typeof body.slug === "string" && body.slug.trim()) {
      updates.slug = slugify(body.slug);
    }
    if (typeof body.client === "string") updates.client = body.client.trim();
    if (typeof body.category === "string") updates.category = body.category.trim();
    if (typeof body.year === "string") updates.year = body.year.trim();
    if (typeof body.summary === "string") updates.summary = body.summary.trim();
    if (typeof body.content === "string") updates.content = sanitizeRichHtml(body.content);
    if (typeof body.challenge === "string") updates.challenge = body.challenge.trim();
    if (typeof body.solution === "string") updates.solution = body.solution.trim();
    if (typeof body.impact === "string") updates.impact = body.impact.trim();
    if (Array.isArray(body.techStack)) updates.techStack = body.techStack;
    if (Array.isArray(body.gallery)) updates.gallery = body.gallery;
    if ("coverImage" in body) updates.coverImage = body.coverImage || null;
    if ("coverAlt" in body) updates.coverAlt = body.coverAlt || null;
    if ("liveUrl" in body) updates.liveUrl = body.liveUrl || null;
    if ("seoTitle" in body) updates.seoTitle = body.seoTitle || null;
    if ("seoDescription" in body) updates.seoDescription = body.seoDescription || null;
    if ("ogImage" in body) updates.ogImage = body.ogImage || null;
    if (typeof body.featured === "boolean") updates.featured = body.featured;
    if (typeof body.sortOrder === "number") updates.sortOrder = body.sortOrder;

    if ("status" in body || "published" in body) {
      const nextStatus =
        body.status === "draft" || body.published === false ? "draft" : "published";
      updates.status = nextStatus;
      updates.published = nextStatus === "published";
    }

    const [updated] = await db
      .update(projects)
      .set(updates)
      .where(eq(projects.id, id))
      .returning();

    revalidateTag("projects");
    return NextResponse.json({ ok: true, project: updated });
  } catch (err) {
    console.error("[API /admin/projects PATCH]:", err);
    return NextResponse.json(
      { error: "Erreur lors de la mise à jour du projet." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const id = Number(searchParams.get("id"));
  if (!id) {
    return NextResponse.json({ error: "ID requis" }, { status: 400 });
  }
  await db.delete(projects).where(eq(projects.id, id));
  revalidateTag("projects");
  return NextResponse.json({ ok: true });
}
