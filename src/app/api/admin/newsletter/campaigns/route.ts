import { NextResponse } from "next/server";
import { z } from "zod";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { newsletterCampaigns } from "@/db/schema";
import { getAdminSession } from "@/lib/auth";
import { sanitizeRichHtml } from "@/lib/sanitize";
import {
  getNewsletterSettings,
  getPublicBaseUrl,
  processDueScheduledCampaigns,
} from "@/lib/newsletter";

const createSchema = z.object({
  name: z.string().trim().min(2, "Nom de campagne requis.").max(180),
  subject: z.string().trim().min(2, "Objet de l'e-mail requis.").max(240),
  preheader: z.string().trim().max(260).optional().default(""),
  content: z.string().optional().default(""),
  senderName: z.string().trim().max(140).optional(),
  senderEmail: z.string().trim().max(180).optional(),
  replyTo: z.string().trim().max(180).optional(),
  audience: z.enum(["active"]).optional().default("active"),
  status: z.enum(["draft", "scheduled"]).optional().default("draft"),
  scheduledAt: z.string().datetime().optional().nullable(),
});

export async function GET(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: "Non autorisé." }, { status: 401 });
  }

  await processDueScheduledCampaigns(getPublicBaseUrl(request.url)).catch(
    (err) => console.error("[Newsletter cron-check]", err)
  );

  const campaigns = await db
    .select()
    .from(newsletterCampaigns)
    .orderBy(desc(newsletterCampaigns.createdAt));

  return NextResponse.json({ ok: true, campaigns });
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: "Non autorisé." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message || "Données invalides." },
      { status: 400 }
    );
  }

  const defaults = await getNewsletterSettings();
  const data = parsed.data;
  const scheduledDate = data.scheduledAt ? new Date(data.scheduledAt) : null;

  if (data.status === "scheduled" && (!scheduledDate || scheduledDate <= new Date())) {
    return NextResponse.json(
      { ok: false, error: "La date de programmation doit être dans le futur." },
      { status: 400 }
    );
  }

  const [created] = await db
    .insert(newsletterCampaigns)
    .values({
      name: data.name,
      subject: data.subject,
      preheader: data.preheader || "",
      content: sanitizeRichHtml(data.content || ""),
      senderName: data.senderName?.trim() || defaults.senderName,
      senderEmail: data.senderEmail?.trim() || defaults.senderEmail,
      replyTo: data.replyTo?.trim() || defaults.replyTo,
      audience: data.audience || "active",
      status: data.status,
      scheduledAt: data.status === "scheduled" ? scheduledDate : null,
    })
    .returning();

  return NextResponse.json({ ok: true, campaign: created }, { status: 201 });
}
