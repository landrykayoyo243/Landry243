import nodemailer from "nodemailer";
import { EMAIL_SIGNATURE_HTML } from "@/components/LandrySignature";

interface ContactEmailPayload {
  fullName: string;
  email: string;
  organization?: string | null;
  serviceType: string;
  subject: string;
  message: string;
}

export async function sendContactNotification(
  payload: ContactEmailPayload
): Promise<{ sent: boolean; error?: string }> {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 465);
  const secure = process.env.SMTP_SECURE === "true";
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASSWORD;
  const from = process.env.SMTP_FROM || user;
  const to = process.env.CONTACT_EMAIL || user;

  if (!host || !user || !pass || !to) {
    return { sent: false, error: "Configuration SMTP incomplète." };
  }

  try {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure,
      auth: { user, pass },
    });

    const orgLine = payload.organization
      ? `<p><strong>Organisation :</strong> ${escapeHtml(payload.organization)}</p>`
      : "";

    await transporter.sendMail({
      from: `"Landry Net Portfolio" <${from}>`,
      to,
      replyTo: payload.email,
      subject: `[Portfolio] ${payload.serviceType} — ${payload.subject}`,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; color: #0f172a; line-height: 1.6;">
          <div style="border-bottom: 2px solid #1d4ed8; padding-bottom: 12px; margin-bottom: 20px;">
            <h2 style="margin: 0; font-size: 20px; color: #0f172a;">Nouveau message depuis votre portfolio</h2>
          </div>
          <p><strong>Nom :</strong> ${escapeHtml(payload.fullName)}</p>
          <p><strong>Email :</strong> <a href="mailto:${escapeHtml(payload.email)}">${escapeHtml(payload.email)}</a></p>
          ${orgLine}
          <p><strong>Domaine :</strong> ${escapeHtml(payload.serviceType)}</p>
          <p><strong>Objet :</strong> ${escapeHtml(payload.subject)}</p>
          <div style="background: #f8fafc; border-left: 3px solid #1d4ed8; padding: 16px; margin-top: 16px; border-radius: 4px;">
            <p style="margin: 0; white-space: pre-wrap;">${escapeHtml(payload.message)}</p>
          </div>
          ${EMAIL_SIGNATURE_HTML}
          <p style="font-size: 12px; color: #64748b; margin-top: 16px;">
            Ce message a également été enregistré dans votre base de données PostgreSQL.
          </p>
        </div>
      `,
    });

    return { sent: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Erreur SMTP inconnue";
    console.error("[SMTP] Échec d'envoi:", message);
    return { sent: false, error: message };
  }
}

export interface SmtpStatusInfo {
  configured: boolean;
  host: string | null;
  port: number;
  secure: boolean;
  from: string | null;
  userMasked: string | null;
}

export function getSmtpStatus(): SmtpStatusInfo {
  const host = process.env.SMTP_HOST?.trim() || null;
  const port = Number(process.env.SMTP_PORT || 465);
  const secure = process.env.SMTP_SECURE === "true";
  const user = process.env.SMTP_USER?.trim() || null;
  const pass = process.env.SMTP_PASSWORD?.trim() || null;
  const from = process.env.SMTP_FROM?.trim() || user;

  let userMasked: string | null = null;
  if (user) {
    const [local, domain] = user.split("@");
    userMasked = domain
      ? `${(local || "").slice(0, 2)}***@${domain}`
      : `${user.slice(0, 2)}***`;
  }

  return {
    configured: Boolean(host && user && pass),
    host,
    port,
    secure,
    from,
    userMasked,
  };
}

export async function verifySmtpConnection(): Promise<{
  ok: boolean;
  error?: string;
}> {
  const status = getSmtpStatus();
  if (!status.configured) {
    return {
      ok: false,
      error:
        "Variables SMTP manquantes (SMTP_HOST, SMTP_USER, SMTP_PASSWORD dans .env).",
    };
  }
  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 465),
      secure: process.env.SMTP_SECURE === "true",
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD,
      },
    });
    await transporter.verify();
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error
          ? err.message
          : "Impossible de joindre le serveur SMTP.",
    };
  }
}

export async function sendRawNewsletterEmail(params: {
  to: string;
  subject: string;
  html: string;
  text?: string;
  fromName: string;
  fromEmail?: string;
  replyTo?: string;
  unsubscribeUrl?: string;
}): Promise<{
  sent: boolean;
  messageId?: string;
  error?: string;
  isBounce?: boolean;
}> {
  const status = getSmtpStatus();
  if (!status.configured) {
    return {
      sent: false,
      error:
        "Configuration SMTP absente : définissez SMTP_HOST, SMTP_USER et SMTP_PASSWORD.",
    };
  }

  const fromAddress = params.fromEmail?.trim() || status.from || process.env.SMTP_USER!;
  const safeFromName = params.fromName.replace(/["<>]/g, "").trim() || "Landry Net";

  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 465),
      secure: process.env.SMTP_SECURE === "true",
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD,
      },
    });

    const headers: Record<string, string> = {};
    if (params.unsubscribeUrl) {
      headers["List-Unsubscribe"] = `<${params.unsubscribeUrl}>`;
      headers["List-Unsubscribe-Post"] = "List-Unsubscribe=One-Click";
    }

    const info = await transporter.sendMail({
      from: `"${safeFromName}" <${fromAddress}>`,
      to: params.to,
      replyTo: params.replyTo?.trim() || fromAddress,
      subject: params.subject,
      html: params.html,
      text: params.text,
      headers,
    });

    return { sent: true, messageId: info.messageId };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Erreur SMTP";
    const isBounce =
      /550|551|552|553|554|mailbox|recipient|user unknown|invalid address/i.test(
        message
      );
    return { sent: false, error: message, isBounce };
  }
}

export interface ContactReplyPayload {
  toEmail: string;
  toName: string;
  subject: string;
  replyBody: string;
  originalSubject: string;
  originalMessage: string;
  threadId?: number;
  replySequence?: number;
}

export async function sendContactReply(
  payload: ContactReplyPayload
): Promise<{ sent: boolean; messageId?: string; error?: string }> {
  const host = process.env.SMTP_HOST?.trim();
  const port = Number(process.env.SMTP_PORT || 465);
  const secure = process.env.SMTP_SECURE === "true";
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASSWORD?.trim();
  const from = process.env.SMTP_FROM?.trim() || user;
  const replyTo = process.env.CONTACT_EMAIL?.trim() || from;

  if (!host || !user || !pass || !from) {
    return {
      sent: false,
      error:
        "Configuration SMTP incomplète (SMTP_HOST, SMTP_USER, SMTP_PASSWORD).",
    };
  }

  try {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure,
      auth: { user, pass },
    });

    const domain = from.includes("@") ? from.split("@")[1] : "landry.net";
    const headers: Record<string, string> = {};
    if (payload.threadId) {
      const rootMsgId = `<contact-${payload.threadId}@${domain}>`;
      headers["In-Reply-To"] = rootMsgId;
      headers["References"] = rootMsgId;
      headers["Message-ID"] = `<contact-${payload.threadId}-r${payload.replySequence ?? Date.now()}@${domain}>`;
    }

    const text = [
      payload.replyBody,
      "",
      `---`,
      `Message original de ${payload.toName} (${payload.originalSubject}) :`,
      payload.originalMessage,
    ].join("\n");

    const info = await transporter.sendMail({
      from: `"Landry Kayoyo — Landry Net" <${from}>`,
      to: payload.toName
        ? `"${payload.toName.replace(/["<>]/g, "").trim()}" <${payload.toEmail}>`
        : payload.toEmail,
      replyTo,
      subject: payload.subject,
      text,
      headers,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; color: #0f172a; line-height: 1.65;">
          <div style="white-space: pre-wrap; font-size: 15px; color: #0f172a;">${escapeHtml(payload.replyBody)}</div>
          ${EMAIL_SIGNATURE_HTML}
          <div style="margin-top: 24px; padding-top: 16px; border-top: 1px solid #e2e8f0;">
            <p style="margin: 0 0 8px 0; font-size: 12px; color: #64748b;">
              En réponse à votre message : <strong>${escapeHtml(payload.originalSubject)}</strong>
            </p>
            <blockquote style="margin: 0; padding: 10px 14px; border-left: 3px solid #cbd5e1; background: #f8fafc; color: #475569; font-size: 13px; white-space: pre-wrap;">${escapeHtml(payload.originalMessage)}</blockquote>
          </div>
        </div>
      `,
    });

    return { sent: true, messageId: info.messageId };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Erreur SMTP inconnue";
    console.error("[SMTP] Échec d'envoi de la réponse:", message);
    return { sent: false, error: message };
  }
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
