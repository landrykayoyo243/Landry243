import { NextResponse } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { newsletterCampaigns } from "@/db/schema";
import { getAdminSession } from "@/lib/auth";
import { sendRawNewsletterEmail } from "@/lib/mailer";
import {
  buildNewsletterEmailHtml,
  extractNameFromEmail,
  getNewsletterSettings,
  getPublicBaseUrl,
  personalizeNewsletterText,
  sendNewsletterCampaignNow,
} from "@/lib/newsletter";

const bodySchema = z.object({
  mode: z.enum(["test", "send"]),
  testEmail: z.string().trim().email("Adresse e-mail de test invalide.").optional(),
});

export async function POST(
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

  const body = await request.json().catch(() => null);
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message || "Requête invalide." },
      { status: 400 }
    );
  }

  const baseUrl = getPublicBaseUrl(request.url);

  if (parsed.data.mode === "test") {
    if (!parsed.data.testEmail) {
      return NextResponse.json(
        { ok: false, error: "Veuillez saisir une adresse e-mail de test." },
        { status: 400 }
      );
    }

    const [campaign] = await db
      .select()
      .from(newsletterCampaigns)
      .where(eq(newsletterCampaigns.id, campaignId))
      .limit(1);

    if (!campaign) {
      return NextResponse.json({ ok: false, error: "Campagne introuvable." }, { status: 404 });
    }

    const settings = await getNewsletterSettings();
    const testDisplayName =
      session.name?.trim() || extractNameFromEmail(parsed.data.testEmail);
    const testSubject = personalizeNewsletterText(
      campaign.subject,
      testDisplayName,
      false
    );
    const testPreheader = personalizeNewsletterText(
      campaign.preheader,
      testDisplayName,
      false
    );
    const testContent = personalizeNewsletterText(
      campaign.content,
      testDisplayName,
      true
    );
    const html = buildNewsletterEmailHtml({
      subject: `[TEST] ${testSubject}`,
      preheader: testPreheader,
      content: testContent,
      settings,
      unsubscribeUrl: `${baseUrl}/desabonnement`,
      baseUrl,
    });

    const res = await sendRawNewsletterEmail({
      to: parsed.data.testEmail,
      subject: `[TEST] ${testSubject}`,
      html,
      fromName: campaign.senderName || settings.senderName,
      fromEmail: campaign.senderEmail || settings.senderEmail,
      replyTo: campaign.replyTo || settings.replyTo,
    });

    if (!res.sent) {
      return NextResponse.json(
        { ok: false, error: res.error || "Échec de l'envoi de test SMTP." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ok: true,
      message: `E-mail de test envoyé à ${parsed.data.testEmail}.`,
    });
  }

  const result = await sendNewsletterCampaignNow(campaignId, baseUrl);
  if (!result.ok) {
    return NextResponse.json(
      { ok: false, error: result.error || "Échec de l'envoi de la campagne.", result },
      { status: 500 }
    );
  }

  return NextResponse.json({
    ok: true,
    result,
    message: `Campagne envoyée : ${result.sentCount}/${result.totalRecipients} destinataire(s).`,
  });
}
