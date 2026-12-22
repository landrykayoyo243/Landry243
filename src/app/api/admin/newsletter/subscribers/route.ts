import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { newsletterSubscribers } from "@/db/schema";
import { getAdminSession } from "@/lib/auth";

const createSchema = z.object({
  email: z.string().trim().email("Adresse e-mail invalide.").max(180),
  name: z.string().trim().max(120).optional().nullable(),
  status: z.enum(["active", "pending", "unsubscribed", "invalid"]).default("active"),
  source: z.string().trim().max(60).default("admin"),
  consentConfirmed: z.boolean().refine((v) => v === true, {
    message: "Le consentement de l'abonné doit être confirmé.",
  }),
});

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: "Non autorisé." }, { status: 401 });
  }

  const rows = await db
    .select()
    .from(newsletterSubscribers)
    .orderBy(desc(newsletterSubscribers.createdAt));

  return NextResponse.json({ ok: true, subscribers: rows });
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

  const email = parsed.data.email.toLowerCase();
  const existing = await db
    .select({ id: newsletterSubscribers.id })
    .from(newsletterSubscribers)
    .where(eq(newsletterSubscribers.email, email))
    .limit(1);

  if (existing.length > 0) {
    return NextResponse.json(
      { ok: false, error: "Cette adresse e-mail est déjà enregistrée." },
      { status: 409 }
    );
  }

  const isActive = parsed.data.status === "active";
  const [created] = await db
    .insert(newsletterSubscribers)
    .values({
      email,
      name: parsed.data.name?.trim() || null,
      active: isActive,
      status: parsed.data.status,
      source: parsed.data.source || "admin",
      unsubscribeToken: crypto.randomUUID(),
      lastInteractionAt: new Date(),
    })
    .returning();

  return NextResponse.json({ ok: true, subscriber: created }, { status: 201 });
}
