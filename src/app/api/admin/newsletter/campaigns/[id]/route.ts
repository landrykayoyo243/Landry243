import { NextResponse } from "next/server";
import { z } from "zod";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { newsletterCampaigns, newsletterDeliveryLogs } from "@/db/schema";
import { getAdminSession } from "@/lib/auth";
import { sanitizeRichHtml } from "@/lib/sanitize";

const updateSchema = z.object({
  name: z.string().trim().min(2).max(180).optional(),
  subject: z.string().trim().min(2).max(240).optional(),
  preheader: z.string().trim().max(260).optional(),
  content: z.string().optional(),
  senderName: z.string().trim().max(140).optional(),
  senderEmail: z.string().trim().max(180).optional(),
  replyTo: z.string().trim().max(180).optional(),
  audience: z.enum(["active"]).optional(),
  status: z.enum(["draft", "scheduled"]).optional(),
  scheduledAt: z.string().datetime().optional().nullable(),
});

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: "Non autorisé." }, { status: 401 });
  }

  const { id } = await context.params;
  const campaignId = Number(id);
  if (!Number.isInteger(campaignId) || campaignId <= 0) {
    return NextResponse.json({ ok: false, error: "Identifiant invalide." }, { status: 400 });
  }

  const [campaign] = await db
    .select()
    .from(newsletterCampaigns)
    .where(eq(newsletterCampaigns.id, campaignId))
    .limit(1);

  if (!campaign) {
    return NextResponse.json({ ok: false, error: "Campagne introuvable." }, { status: 404 });
  }

  const logs = await db
    .select()
    .from(newsletterDeliveryLogs)
    .where(eq(newsletterDeliveryLogs.campaignId, campaignId))
    .orderBy(desc(newsletterDeliveryLogs.sentAt));

  return NextResponse.json({ ok: true, campaign, logs });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: "Non autorisé." }, { status: 401 });
  }

  const { id } = await context.params;
  const campaignId = Number(id);
  if (!Number.isInteger(campaignId) || campaignId <= 0) {
    return NextResponse.json({ ok: false, error: "Identifiant invalide." }, { status: 400 });
  }

  const [existing] = await db
    .select()
    .from(newsletterCampaigns)
    .where(eq(newsletterCampaigns.id, campaignId))
    .limit(1);

  if (!existing) {
    return NextResponse.json({ ok: false, error: "Campagne introuvable." }, { status: 404 });
  }

  if (existing.status === "sent" || existing.status === "sending") {
    return NextResponse.json(
      { ok: false, error: "Une campagne déjà envoyée ne peut plus être modifiée. Dupliquez-la." },
      { status: 400 }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message || "Données invalides." },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const nextStatus = data.status ?? existing.status;
  const scheduledDate =
    data.scheduledAt === null
      ? null
      : data.scheduledAt
      ? new Date(data.scheduledAt)
      : existing.scheduledAt;

  if (nextStatus === "scheduled" && (!scheduledDate || scheduledDate <= new Date())) {
    return NextResponse.json(
      { ok: false, error: "La date de programmation doit être dans le futur." },
      { status: 400 }
    );
  }

  const [updated] = await db
    .update(newsletterCampaigns)
    .set({
      ...(data.name !== undefined ? { name: data.name } : {}),
      ...(data.subject !== undefined ? { subject: data.subject } : {}),
      ...(data.preheader !== undefined ? { preheader: data.preheader } : {}),
      ...(data.content !== undefined ? { content: sanitizeRichHtml(data.content) } : {}),
      ...(data.senderName !== undefined ? { senderName: data.senderName } : {}),
      ...(data.senderEmail !== undefined ? { senderEmail: data.senderEmail } : {}),
      ...(data.replyTo !== undefined ? { replyTo: data.replyTo } : {}),
      ...(data.audience !== undefined ? { audience: data.audience } : {}),
      status: nextStatus,
      scheduledAt: nextStatus === "draft" ? null : scheduledDate,
      updatedAt: new Date(),
    })
    .where(eq(newsletterCampaigns.id, campaignId))
    .returning();

  return NextResponse.json({ ok: true, campaign: updated });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: "Non autorisé." }, { status: 401 });
  }

  const { id } = await context.params;
  const campaignId = Number(id);
  if (!Number.isInteger(campaignId) || campaignId <= 0) {
    return NextResponse.json({ ok: false, error: "Identifiant invalide." }, { status: 400 });
  }

  await db
    .delete(newsletterDeliveryLogs)
    .where(eq(newsletterDeliveryLogs.campaignId, campaignId));
  await db
    .delete(newsletterCampaigns)
    .where(eq(newsletterCampaigns.id, campaignId));

  return NextResponse.json({ ok: true });
}
