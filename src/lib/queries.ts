import { asc, desc, eq } from "drizzle-orm";
import { unstable_cache } from "next/cache";
import { db } from "@/db";
import { projects, articles, siteProfile as siteProfileTable } from "@/db/schema";
import { siteProfile as siteProfileFallback } from "@/data/site";

export const getPublishedProjects = unstable_cache(
  async (limit?: number) => {
    try {
      const query = db
        .select()
        .from(projects)
        .where(eq(projects.published, true))
        .orderBy(asc(projects.sortOrder), desc(projects.createdAt));

      if (limit) {
        return await query.limit(limit);
      }
      return await query;
    } catch (err) {
      console.error("Failed to fetch published projects:", err);
      return [];
    }
  },
  ["published-projects"],
  { revalidate: 60, tags: ["projects"] }
);

export async function getProjectBySlug(slug: string) {
  try {
    const rows = await db
      .select()
      .from(projects)
      .where(eq(projects.slug, slug))
      .limit(1);
    return rows[0] ?? null;
  } catch (err) {
    console.error("Failed to fetch project by slug:", err);
    return null;
  }
}

export const getPublishedArticles = unstable_cache(
  async (limit?: number) => {
    try {
      const query = db
        .select()
        .from(articles)
        .where(eq(articles.published, true))
        .orderBy(desc(articles.publishedAt));

      if (limit) {
        return await query.limit(limit);
      }
      return await query;
    } catch (err) {
      console.error("Failed to fetch published articles:", err);
      return [];
    }
  },
  ["published-articles"],
  { revalidate: 60, tags: ["articles"] }
);

export async function getArticleBySlug(slug: string) {
  try {
    const rows = await db
      .select()
      .from(articles)
      .where(eq(articles.slug, slug))
      .limit(1);
    return rows[0] ?? null;
  } catch (err) {
    console.error("Failed to fetch article by slug:", err);
    return null;
  }
}

export const getSiteProfile = unstable_cache(
  async () => {
    try {
      const rows = await db.select().from(siteProfileTable).limit(1);
      const row = rows[0];
      if (!row) return siteProfileFallback;
      const digits = row.whatsappNumber.replace(/[^0-9]/g, "");
      return {
        ...siteProfileFallback,
        name: row.name || siteProfileFallback.name,
        brandName: row.brandName || siteProfileFallback.brandName,
        email: row.email || siteProfileFallback.email,
        phone: row.phone || siteProfileFallback.phone,
        phoneHref: `tel:+${row.phone.replace(/[^0-9]/g, "")}`,
        whatsappNumber: digits || siteProfileFallback.whatsappNumber,
        location: row.location || siteProfileFallback.location,
        availabilityStatus:
          row.availabilityStatus || siteProfileFallback.availabilityStatus,
      };
    } catch (err) {
      console.error("Failed to fetch site profile:", err);
      return siteProfileFallback;
    }
  },
  ["site-profile"],
  { revalidate: 60, tags: ["site-profile"] }
);
