import { NextResponse } from "next/server";
import { z } from "zod";
import { eq, or } from "drizzle-orm";
import { db } from "@/db";
import { newsletterSubscribers } from "@/db/schema";

const schema = z.object({
  token: z.string().trim().max(120).optional(),
  email: z.string().trim().email().max(180).optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = schema.safeParse(body);
    if (!parsed.success || (!parsed.data.token && !parsed.data.email)) {
      return NextResponse.json(
        { ok: false, error: "Lien de désabonnement ou adresse e-mail requis." },
        { status: 400 }
      );
    }

    const token = parsed.data.token?.trim();
    const email = parsed.data.email?.trim().toLowerCase();

    const cond =
      token && email
        ? or(
            eq(newsletterSubscribers.unsubscribeToken, token),
            eq(newsletterSubscribers.email, email)
          )
        : token
        ? eq(newsletterSubscribers.unsubscribeToken, token)
        : eq(newsletterSubscribers.email, email!);

    const matches = await db
      .select()
      .from(newsletterSubscribers)
      .where(cond)
      .limit(1);

    if (matches.length === 0) {
      return NextResponse.json(
        { ok: false, error: "Aucun abonnement correspondant trouvé." },
        { status: 404 }
      );
    }

    const now = new Date();
    await db
      .update(newsletterSubscribers)
      .set({
        active: false,
        status: "unsubscribed",
        unsubscribedAt: now,
        lastInteractionAt: now,
      })
      .where(eq(newsletterSubscribers.id, matches[0].id));

    return NextResponse.json({
      ok: true,
      email: matches[0].email,
      message: "Vous avez bien été désabonné de la newsletter Landry Net.",
    });
  } catch (err) {
    console.error("[API /newsletter/unsubscribe] Error:", err);
    return NextResponse.json(
      { ok: false, error: "Impossible de traiter le désabonnement." },
      { status: 500 }
    );
  }
}
