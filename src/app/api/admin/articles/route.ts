import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { desc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { articles } from "@/db/schema";
import { getAdminSession } from "@/lib/auth";
import { estimateWordStats, sanitizeRichHtml, slugify } from "@/lib/sanitize";

function normalizeStatus(status?: string, published?: boolean) {
  if (status && ["draft", "pending", "published", "archived"].includes(status)) {
    return status;
  }
  return published === false ? "draft" : "published";
}

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }
  const rows = await db
    .select()
    .from(articles)
    .orderBy(desc(articles.updatedAt), desc(articles.publishedAt));
  return NextResponse.json({ articles: rows });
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
        .from(articles)
        .where(eq(articles.id, Number(body.id)))
        .limit(1);

      if (!source) {
        return NextResponse.json({ error: "Article introuvable" }, { status: 404 });
      }

      const [copy] = await db
        .insert(articles)
        .values({
          slug: `${source.slug}-copie-${Date.now().toString().slice(-4)}`,
          title: `${source.title} (Copie)`,
          category: source.category,
          tags: source.tags,
          excerpt: source.excerpt,
          content: source.content,
          readTime: source.readTime,
          coverImage: source.coverImage,
          coverAlt: source.coverAlt,
          status: "draft",
          seoTitle: source.seoTitle,
          seoDescription: source.seoDescription,
          ogImage: source.ogImage,
          canonicalUrl: source.canonicalUrl,
          featured: false,
          published: false,
        })
        .returning();

      revalidateTag("articles");
      return NextResponse.json({ ok: true, article: copy });
    }

    const title = String(body.title || "").trim();
    if (!title) {
      return NextResponse.json({ error: "Le titre est requis." }, { status: 400 });
    }

    const cleanContent = sanitizeRichHtml(String(body.content || ""));
    const { readTime } = estimateWordStats(cleanContent);
    const status = normalizeStatus(body.status, body.published);
    const baseSlug = slugify(body.slug || title) || "article";
    const slug = `${baseSlug}-${Date.now().toString().slice(-4)}`;

    const [created] = await db
      .insert(articles)
      .values({
        slug,
        title,
        category: String(body.category || "Réseaux & Sécurité").trim(),
        tags: Array.isArray(body.tags) ? body.tags : [],
        excerpt: String(body.excerpt || "").trim(),
        content: cleanContent,
        readTime: body.readTime || readTime,
        coverImage: body.coverImage || null,
        coverAlt: body.coverAlt || null,
        status,
        scheduledAt: body.scheduledAt ? new Date(body.scheduledAt) : null,
        seoTitle: body.seoTitle || null,
        seoDescription: body.seoDescription || null,
        ogImage: body.ogImage || null,
        canonicalUrl: body.canonicalUrl || null,
        featured: Boolean(body.featured),
        published: status === "published",
        publishedAt: body.publishedAt ? new Date(body.publishedAt) : new Date(),
        updatedAt: new Date(),
      })
      .returning();

    revalidateTag("articles");
    return NextResponse.json({ ok: true, article: created });
  } catch (err) {
    console.error("[API /admin/articles POST]:", err);
    return NextResponse.json(
      { error: "Erreur lors de l'enregistrement de l'article." },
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

    // Bulk actions
    if (Array.isArray(body.ids) && body.ids.length > 0 && body.bulkAction) {
      const ids = body.ids.map(Number).filter(Boolean);
      if (body.bulkAction === "delete") {
        await db.delete(articles).where(inArray(articles.id, ids));
      } else {
        const status = normalizeStatus(body.bulkAction);
        await db
          .update(articles)
          .set({
            status,
            published: status === "published",
            updatedAt: new Date(),
          })
          .where(inArray(articles.id, ids));
      }
      revalidateTag("articles");
      return NextResponse.json({ ok: true });
    }

    const id = Number(body.id);
    if (!id) {
      return NextResponse.json({ error: "ID requis" }, { status: 400 });
    }

    const updates: Record<string, unknown> = { updatedAt: new Date() };

    if (typeof body.title === "string") updates.title = body.title.trim();
    if (typeof body.slug === "string" && body.slug.trim()) {
      updates.slug = slugify(body.slug);
    }
    if (typeof body.category === "string") updates.category = body.category.trim();
    if (Array.isArray(body.tags)) updates.tags = body.tags;
    if (typeof body.excerpt === "string") updates.excerpt = body.excerpt.trim();
    if (typeof body.content === "string") {
      const clean = sanitizeRichHtml(body.content);
      updates.content = clean;
      updates.readTime = body.readTime || estimateWordStats(clean).readTime;
    }
    if ("coverImage" in body) updates.coverImage = body.coverImage || null;
    if ("coverAlt" in body) updates.coverAlt = body.coverAlt || null;
    if ("scheduledAt" in body) {
      updates.scheduledAt = body.scheduledAt ? new Date(body.scheduledAt) : null;
    }
    if ("publishedAt" in body && body.publishedAt) {
      updates.publishedAt = new Date(body.publishedAt);
    }
    if ("seoTitle" in body) updates.seoTitle = body.seoTitle || null;
    if ("seoDescription" in body) updates.seoDescription = body.seoDescription || null;
    if ("ogImage" in body) updates.ogImage = body.ogImage || null;
    if ("canonicalUrl" in body) updates.canonicalUrl = body.canonicalUrl || null;
    if (typeof body.featured === "boolean") updates.featured = body.featured;

    if ("status" in body || "published" in body) {
      const nextStatus = normalizeStatus(body.status, body.published);
      updates.status = nextStatus;
      updates.published = nextStatus === "published";
    }

    const [updated] = await db
      .update(articles)
      .set(updates)
      .where(eq(articles.id, id))
      .returning();

    revalidateTag("articles");
    return NextResponse.json({ ok: true, article: updated });
  } catch (err) {
    console.error("[API /admin/articles PATCH]:", err);
    return NextResponse.json(
      { error: "Erreur lors de la mise à jour." },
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
  await db.delete(articles).where(eq(articles.id, id));
  revalidateTag("articles");
  return NextResponse.json({ ok: true });
}
