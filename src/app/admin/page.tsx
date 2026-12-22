import { redirect } from "next/navigation";
import { asc, desc, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  articles,
  contactMessages,
  contactReplies,
  mediaAssets,
  newsletterCampaigns,
  newsletterSubscribers,
  projects,
  siteProfile,
} from "@/db/schema";
import { getAdminSession } from "@/lib/auth";
import { getSmtpStatus } from "@/lib/mailer";
import { getNewsletterSettings } from "@/lib/newsletter";
import { CmsDashboard } from "@/components/cms/CmsDashboard";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

export default async function AdminPage() {
  const session = await getAdminSession();

  if (!session) {
    redirect("/acces-refuse");
  }

  const [
    msgRows,
    projRows,
    artRows,
    mediaRows,
    profileRows,
    subRows,
    campRows,
    nlSettings,
  ] = await Promise.all([
    db.select().from(contactMessages).orderBy(desc(contactMessages.createdAt)),
    db
      .select()
      .from(projects)
      .orderBy(asc(projects.sortOrder), desc(projects.createdAt)),
    db
      .select()
      .from(articles)
      .orderBy(desc(articles.updatedAt), desc(articles.publishedAt)),
    db.select().from(mediaAssets).orderBy(desc(mediaAssets.createdAt)),
    db.select().from(siteProfile).limit(1),
    db
      .select()
      .from(newsletterSubscribers)
      .orderBy(desc(newsletterSubscribers.createdAt)),
    db
      .select()
      .from(newsletterCampaigns)
      .orderBy(desc(newsletterCampaigns.createdAt)),
    getNewsletterSettings(),
  ]);

  const replyStatsMap = new Map<
    number,
    { count: number; lastReplyAt: string | null }
  >();
  try {
    const replyStats = await db
      .select({
        messageId: contactReplies.messageId,
        count: sql<number>`count(*)::int`,
        lastReplyAt: sql<Date | null>`max(${contactReplies.createdAt})`,
      })
      .from(contactReplies)
      .groupBy(contactReplies.messageId);

    for (const s of replyStats) {
      replyStatsMap.set(s.messageId, {
        count: Number(s.count) || 0,
        lastReplyAt: s.lastReplyAt
          ? new Date(s.lastReplyAt).toISOString()
          : null,
      });
    }
  } catch {
    // Table may not exist yet before the first reply is sent
  }

  const smtpStatus = getSmtpStatus();

  return (
    <CmsDashboard
      session={{ email: session.email, name: session.name }}
      initialMessages={msgRows.map((m) => {
        const stat = replyStatsMap.get(m.id);
        return {
          ...m,
          createdAt: m.createdAt.toISOString(),
          replyCount: stat?.count ?? 0,
          lastReplyAt: stat?.lastReplyAt ?? null,
        };
      })}
      initialProjects={projRows}
      initialArticles={artRows}
      initialMedia={mediaRows}
      initialProfile={profileRows[0] ?? null}
      subscriberCount={subRows.length}
      initialNewsletter={{
        subscribers: subRows.map((s) => ({
          ...s,
          lastInteractionAt: s.lastInteractionAt?.toISOString() ?? null,
          unsubscribedAt: s.unsubscribedAt?.toISOString() ?? null,
          createdAt: s.createdAt.toISOString(),
        })),
        campaigns: campRows.map((c) => ({
          ...c,
          scheduledAt: c.scheduledAt?.toISOString() ?? null,
          sentAt: c.sentAt?.toISOString() ?? null,
          createdAt: c.createdAt.toISOString(),
          updatedAt: c.updatedAt.toISOString(),
        })),
        settings: nlSettings,
        smtp: smtpStatus,
      }}
    />
  );
}
