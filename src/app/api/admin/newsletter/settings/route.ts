import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import { getSmtpStatus, verifySmtpConnection } from "@/lib/mailer";
import {
  getNewsletterSettings,
  saveNewsletterSettings,
} from "@/lib/newsletter";

const settingsSchema = z.object({
  newsletterName: z.string().trim().min(2).max(140),
  senderName: z.string().trim().min(2).max(140),
  senderEmail: z.string().trim().email("Adresse d'expédition invalide.").max(180),
  replyTo: z.string().trim().email("Adresse de réponse invalide.").max(180),
  footerText: z.string().trim().min(5).max(500),
  contactInfo: z.string().trim().min(3).max(300),
  includeSocialLinks: z.boolean(),
});

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: "Non autorisé." }, { status: 401 });
  }

  const [settings, smtp] = await Promise.all([
    getNewsletterSettings(),
    Promise.resolve(getSmtpStatus()),
  ]);

  return NextResponse.json({ ok: true, settings, smtp });
}

export async function PUT(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: "Non autorisé." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = settingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message || "Paramètres invalides." },
      { status: 400 }
    );
  }

  const saved = await saveNewsletterSettings(parsed.data);
  return NextResponse.json({ ok: true, settings: saved });
}

export async function POST() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: "Non autorisé." }, { status: 401 });
  }

  const check = await verifySmtpConnection();
  return NextResponse.json(
    { ok: check.ok, error: check.error },
    { status: check.ok ? 200 : 500 }
  );
}
