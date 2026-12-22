import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { newsletterSubscribers } from "@/db/schema";

const schema = z.object({
  email: z.string().trim().email("Veuillez saisir une adresse e-mail valide.").max(180),
  name: z.string().trim().max(100).optional(),
  source: z.string().trim().max(60).optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = schema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message || "Adresse e-mail invalide." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const name = parsed.data.name?.trim() || null;
    const source = parsed.data.source?.trim() || "site";
    const now = new Date();

    const existing = await db
      .select()
      .from(newsletterSubscribers)
      .where(eq(newsletterSubscribers.email, email))
      .limit(1);

    let alreadyActive = false;

    if (existing.length > 0) {
      const sub = existing[0];
      alreadyActive = Boolean(sub.active && sub.status === "active");
      if (!alreadyActive) {
        await db
          .update(newsletterSubscribers)
          .set({
            active: true,
            status: "active",
            ...(name ? { name } : {}),
            unsubscribeToken:
              sub.unsubscribeToken || crypto.randomUUID(),
            unsubscribedAt: null,
            lastInteractionAt: now,
          })
          .where(eq(newsletterSubscribers.email, email));
      } else if (name && !sub.name) {
        await db
          .update(newsletterSubscribers)
          .set({ name, lastInteractionAt: now })
          .where(eq(newsletterSubscribers.email, email));
      }
    } else {
      await db.insert(newsletterSubscribers).values({
        email,
        name,
        active: true,
        status: "active",
        source,
        unsubscribeToken: crypto.randomUUID(),
        lastInteractionAt: now,
      });
    }

    return NextResponse.json({
      ok: true,
      alreadyActive,
      message: alreadyActive
        ? "Vous êtes déjà inscrit à la newsletter !"
        : "Inscription confirmée ! Merci de votre confiance.",
    });
  } catch (err) {
    console.error("[API /newsletter] Error:", err);
    return NextResponse.json(
      { ok: false, error: "Impossible d'enregistrer votre inscription pour le moment." },
      { status: 500 }
    );
  }
}
