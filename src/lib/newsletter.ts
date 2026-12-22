import { and, eq, lte } from "drizzle-orm";
import { db } from "@/db";
import {
  newsletterCampaigns,
  newsletterDeliveryLogs,
  newsletterSubscribers,
  siteSettings,
} from "@/db/schema";
import { sendRawNewsletterEmail } from "@/lib/mailer";
import { sanitizeRichHtml } from "@/lib/sanitize";
import { siteProfile } from "@/data/site";
import { EMAIL_SIGNATURE_HTML } from "@/components/LandrySignature";
import { getSiteUrl } from "@/lib/site-url";

export const NEWSLETTER_SETTINGS_KEY = "newsletter_settings";

export interface NewsletterSettings {
  newsletterName: string;
  senderName: string;
  senderEmail: string;
  replyTo: string;
  footerText: string;
  contactInfo: string;
  includeSocialLinks: boolean;
}

export const DEFAULT_NEWSLETTER_SETTINGS: NewsletterSettings = {
  newsletterName: "La Newsletter Landry Net",
  senderName: `${siteProfile.name} — Landry Net`,
  senderEmail: siteProfile.email,
  replyTo: siteProfile.email,
  footerText:
    "Vous recevez cet e-mail car vous êtes inscrit à la newsletter de Landry Net (Systèmes, Réseaux, Cybersécurité & Ingénierie Web).",
  contactInfo: `${siteProfile.name} · ${siteProfile.location} · ${siteProfile.email}`,
  includeSocialLinks: true,
};

export async function getNewsletterSettings(): Promise<NewsletterSettings> {
  const rows = await db
    .select()
    .from(siteSettings)
    .where(eq(siteSettings.key, NEWSLETTER_SETTINGS_KEY))
    .limit(1);

  if (rows.length === 0) return DEFAULT_NEWSLETTER_SETTINGS;

  const val = rows[0].value as Partial<NewsletterSettings>;
  return {
    newsletterName:
      typeof val.newsletterName === "string" && val.newsletterName.trim()
        ? val.newsletterName
        : DEFAULT_NEWSLETTER_SETTINGS.newsletterName,
    senderName:
      typeof val.senderName === "string" && val.senderName.trim()
        ? val.senderName
        : DEFAULT_NEWSLETTER_SETTINGS.senderName,
    senderEmail:
      typeof val.senderEmail === "string"
        ? val.senderEmail
        : DEFAULT_NEWSLETTER_SETTINGS.senderEmail,
    replyTo:
      typeof val.replyTo === "string"
        ? val.replyTo
        : DEFAULT_NEWSLETTER_SETTINGS.replyTo,
    footerText:
      typeof val.footerText === "string" && val.footerText.trim()
        ? val.footerText
        : DEFAULT_NEWSLETTER_SETTINGS.footerText,
    contactInfo:
      typeof val.contactInfo === "string" && val.contactInfo.trim()
        ? val.contactInfo
        : DEFAULT_NEWSLETTER_SETTINGS.contactInfo,
    includeSocialLinks:
      typeof val.includeSocialLinks === "boolean"
        ? val.includeSocialLinks
        : DEFAULT_NEWSLETTER_SETTINGS.includeSocialLinks,
  };
}

export async function saveNewsletterSettings(
  next: NewsletterSettings
): Promise<NewsletterSettings> {
  const payload = next as unknown as Record<string, unknown>;
  const existing = await db
    .select({ id: siteSettings.id })
    .from(siteSettings)
    .where(eq(siteSettings.key, NEWSLETTER_SETTINGS_KEY))
    .limit(1);

  if (existing.length > 0) {
    await db
      .update(siteSettings)
      .set({ value: payload, updatedAt: new Date() })
      .where(eq(siteSettings.key, NEWSLETTER_SETTINGS_KEY));
  } else {
    await db
      .insert(siteSettings)
      .values({ key: NEWSLETTER_SETTINGS_KEY, value: payload });
  }

  return next;
}

export function getPublicBaseUrl(requestUrl?: string): string {
  if (process.env.SITE_URL?.trim()) {
    return getSiteUrl();
  }
  if (requestUrl) {
    try {
      return new URL(requestUrl).origin;
    } catch {
      // ignore
    }
  }
  return getSiteUrl();
}

function escapeHtml(text: string): string {
  return String(text || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export function extractNameFromEmail(email?: string | null): string {
  const local = String(email || "").split("@")[0]?.trim() || "";
  if (!local) return "";
  const cleaned = local
    .replace(/[._-]+/g, " ")
    .replace(/\d+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const first = cleaned.split(" ")[0] || "";
  if (!first) return "";
  return first.charAt(0).toUpperCase() + first.slice(1).toLowerCase();
}

export function personalizeNewsletterText(
  text: string,
  recipientName?: string | null,
  escapeForHtml = false
): string {
  const firstName = recipientName?.trim().split(/\s+/)[0] || "";
  if (!firstName) {
    return String(text || "")
      .replace(/\s*(?:@user|\{\{\s*(?:nom|name)\s*\}\})\b/gi, "")
      .replace(/\s+([,!?;:.])/g, "$1");
  }
  const replacement = escapeForHtml ? escapeHtml(firstName) : firstName;
  return String(text || "").replace(
    /(?:@user|\{\{\s*(?:nom|name)\s*\}\})/gi,
    replacement
  );
}

function inlineEmailStyles(rawHtml: string, baseUrl: string): string {
  const clean = sanitizeRichHtml(rawHtml);

  return clean
    // Make relative image/link URLs absolute for email clients
    .replace(/(src|href)="\/(?!\/)([^"]*)"/gi, `$1="${baseUrl}/$2"`)
    // Style CTA links cleanly for email clients
    .replace(
      /<a([^>]*class="[^"]*nl-cta-btn[^"]*"[^>]*)>/gi,
      `<a$1 style="display:inline-block;background-color:#1a4bff;color:#ffffff;font-weight:600;font-size:14px;text-decoration:none;padding:12px 24px;border-radius:9999px;margin:8px 0;">`
    )
    .replace(/<h1([^>]*)>/gi, `<h1$1 style="font-family:Georgia,serif;font-size:26px;line-height:1.2;color:#0b1233;margin:20px 0 12px;">`)
    .replace(/<h2([^>]*)>/gi, `<h2$1 style="font-family:Georgia,serif;font-size:21px;line-height:1.25;color:#0b1233;margin:18px 0 10px;">`)
    .replace(/<h3([^>]*)>/gi, `<h3$1 style="font-family:Georgia,serif;font-size:18px;line-height:1.3;color:#0b1233;margin:16px 0 8px;">`)
    .replace(/<p([^>]*)>/gi, `<p$1 style="margin:0 0 14px;font-size:15px;line-height:1.65;color:#334155;">`)
    .replace(/<blockquote([^>]*)>/gi, `<blockquote$1 style="margin:16px 0;padding:12px 16px;border-left:3px solid #1a4bff;background-color:#f5f7fe;color:#1e293b;border-radius:0 8px 8px 0;">`)
    .replace(/<hr\s*\/?>/gi, `<hr style="border:none;border-top:1px solid #e2e8f0;margin:24px 0;" />`)
    .replace(/<img([^>]*)>/gi, `<img$1 style="max-width:100%;height:auto;border-radius:10px;display:block;margin:14px auto;">`);
}

export function buildNewsletterEmailHtml(params: {
  subject: string;
  preheader?: string;
  content: string;
  settings: NewsletterSettings;
  unsubscribeUrl: string;
  baseUrl: string;
}): string {
  const bodyHtml = inlineEmailStyles(params.content, params.baseUrl);
  const preheader = params.preheader?.trim()
    ? `<div style="display:none;max-height:0;overflow:hidden;mso-hide:all;">${escapeHtml(params.preheader)}</div>`
    : "";

  const socialsList = [
    { label: "LinkedIn", href: siteProfile.linkedinUrl },
    { label: "YouTube", href: siteProfile.youtubeUrl },
    { label: "X", href: siteProfile.xUrl },
    { label: "Facebook", href: siteProfile.facebookUrl },
  ].filter((s) => Boolean(s.href));

  const logoUrl = `${params.baseUrl}/images/landry-net-logo.jpg`;

  const socialsHtml =
    params.settings.includeSocialLinks && socialsList.length > 0
      ? `<p style="margin:12px 0 0;font-size:12px;color:#64748b;">
          ${socialsList
            .map(
              (s) =>
                `<a href="${escapeHtml(s.href)}" style="color:#1a4bff;text-decoration:none;margin-right:12px;">${escapeHtml(s.label)}</a>`
            )
            .join("")}
        </p>`
      : "";

  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(params.subject)}</title>
</head>
<body style="margin:0;padding:0;background-color:#ffffff;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0f172a;">
  ${preheader}
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#ffffff;">
    <tr>
      <td align="center" style="padding:16px 12px;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:640px;">
          <!-- Header: Logo + Landry Net -->
          <tr>
            <td style="padding:12px 8px 18px;border-bottom:1px solid #e5e7eb;">
              <table role="presentation" cellspacing="0" cellpadding="0">
                <tr>
                  <td style="vertical-align:middle;padding-right:10px;">
                    <img src="${escapeHtml(logoUrl)}" alt="Landry Net" width="32" height="32" style="display:block;border-radius:8px;width:32px;height:32px;object-fit:cover;" />
                  </td>
                  <td style="vertical-align:middle;">
                    <span style="font-size:16px;font-weight:700;color:#0b1233;letter-spacing:-0.02em;">Landry</span>
                    <span style="font-size:16px;font-weight:700;color:#1a4bff;letter-spacing:-0.02em;"> Net</span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Wide, clean message body -->
          <tr>
            <td style="padding:24px 8px 8px;">
              ${bodyHtml}
              ${EMAIL_SIGNATURE_HTML}
            </td>
          </tr>

          <!-- Open, minimal footer -->
          <tr>
            <td style="padding:24px 8px 16px;border-top:1px solid #e5e7eb;">
              <p style="margin:0;font-size:12px;line-height:1.6;color:#64748b;">
                ${escapeHtml(params.settings.footerText)}
              </p>
              <p style="margin:6px 0 0;font-size:12px;color:#64748b;">
                ${escapeHtml(params.settings.contactInfo)}
              </p>
              ${socialsHtml}
              <p style="margin:14px 0 0;font-size:12px;color:#64748b;">
                <a href="${escapeHtml(params.unsubscribeUrl)}" style="color:#475569;text-decoration:underline;">
                  Se désabonner
                </a>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export async function sendNewsletterCampaignNow(
  campaignId: number,
  baseUrl: string
): Promise<{
  ok: boolean;
  status: string;
  totalRecipients: number;
  sentCount: number;
  failedCount: number;
  error?: string;
}> {
  const [campaign] = await db
    .select()
    .from(newsletterCampaigns)
    .where(eq(newsletterCampaigns.id, campaignId))
    .limit(1);

  if (!campaign) {
    return {
      ok: false,
      status: "failed",
      totalRecipients: 0,
      sentCount: 0,
      failedCount: 0,
      error: "Campagne introuvable.",
    };
  }

  if (campaign.status === "sending" || campaign.status === "sent") {
    return {
      ok: false,
      status: campaign.status,
      totalRecipients: campaign.totalRecipients,
      sentCount: campaign.sentCount,
      failedCount: campaign.failedCount,
      error: "Cette campagne a déjà été envoyée ou est en cours d'envoi.",
    };
  }

  // Only active subscribers who have NOT unsubscribed!
  const recipients = await db
    .select()
    .from(newsletterSubscribers)
    .where(
      and(
        eq(newsletterSubscribers.active, true),
        eq(newsletterSubscribers.status, "active")
      )
    );

  if (recipients.length === 0) {
    return {
      ok: false,
      status: campaign.status,
      totalRecipients: 0,
      sentCount: 0,
      failedCount: 0,
      error: "Aucun abonné actif à qui envoyer cette campagne.",
    };
  }

  await db
    .update(newsletterCampaigns)
    .set({
      status: "sending",
      totalRecipients: recipients.length,
      updatedAt: new Date(),
    })
    .where(eq(newsletterCampaigns.id, campaignId));

  const settings = await getNewsletterSettings();
  const fromName = campaign.senderName || settings.senderName;
  const fromEmail = campaign.senderEmail || settings.senderEmail;
  const replyTo = campaign.replyTo || settings.replyTo;

  let sentCount = 0;
  let failedCount = 0;
  let lastError: string | null = null;

  // Send in small sequential batches to avoid overwhelming SMTP
  const BATCH_SIZE = 10;
  for (let i = 0; i < recipients.length; i += BATCH_SIZE) {
    const batch = recipients.slice(i, i + BATCH_SIZE);
    for (const sub of batch) {
      const token = sub.unsubscribeToken || `sub-${sub.id}`;
      const unsubscribeUrl = `${baseUrl}/desabonnement?token=${encodeURIComponent(token)}`;
      const displayName = sub.name?.trim() || extractNameFromEmail(sub.email);
      const personalizedSubject = personalizeNewsletterText(
        campaign.subject,
        displayName,
        false
      );
      const personalizedPreheader = personalizeNewsletterText(
        campaign.preheader,
        displayName,
        false
      );
      const personalizedContent = personalizeNewsletterText(
        campaign.content,
        displayName,
        true
      );
      const html = buildNewsletterEmailHtml({
        subject: personalizedSubject,
        preheader: personalizedPreheader,
        content: personalizedContent,
        settings,
        unsubscribeUrl,
        baseUrl,
      });

      const res = await sendRawNewsletterEmail({
        to: sub.email,
        subject: personalizedSubject,
        html,
        fromName: campaign.senderName,
        fromEmail: campaign.senderEmail,
        replyTo: campaign.replyTo,
        unsubscribeUrl,
      });

      if (res.sent) {
        sentCount++;
        await db.insert(newsletterDeliveryLogs).values({
          campaignId,
          subscriberId: sub.id,
          email: sub.email,
          status: "sent",
        });
        await db
          .update(newsletterSubscribers)
          .set({ lastInteractionAt: new Date() })
          .where(eq(newsletterSubscribers.id, sub.id));
      } else {
        failedCount++;
        lastError = res.error || "Erreur d'envoi SMTP";
        await db.insert(newsletterDeliveryLogs).values({
          campaignId,
          subscriberId: sub.id,
          email: sub.email,
          status: res.isBounce ? "bounced" : "failed",
          error: lastError,
        });
        if (res.isBounce) {
          await db
            .update(newsletterSubscribers)
            .set({ status: "invalid", active: false })
            .where(eq(newsletterSubscribers.id, sub.id));
        }
      }
    }
  }

  const finalStatus =
    sentCount === 0
      ? "failed"
      : failedCount > 0
      ? "partial"
      : "sent";

  await db
    .update(newsletterCampaigns)
    .set({
      status: finalStatus,
      sentAt: sentCount > 0 ? new Date() : null,
      totalRecipients: recipients.length,
      sentCount,
      failedCount,
      lastError,
      updatedAt: new Date(),
    })
    .where(eq(newsletterCampaigns.id, campaignId));

  return {
    ok: sentCount > 0,
    status: finalStatus,
    totalRecipients: recipients.length,
    sentCount,
    failedCount,
    ...(lastError ? { error: lastError } : {}),
  };
}

export async function processDueScheduledCampaigns(baseUrl: string): Promise<number> {
  const due = await db
    .select({ id: newsletterCampaigns.id })
    .from(newsletterCampaigns)
    .where(
      and(
        eq(newsletterCampaigns.status, "scheduled"),
        lte(newsletterCampaigns.scheduledAt, new Date())
      )
    );

  let processed = 0;
  for (const row of due) {
    await sendNewsletterCampaignNow(row.id, baseUrl);
    processed++;
  }
  return processed;
}
