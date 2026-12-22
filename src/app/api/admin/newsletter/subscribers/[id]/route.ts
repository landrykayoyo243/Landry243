import { NextResponse } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { newsletterSubscribers } from "@/db/schema";
import { getAdminSession } from "@/lib/auth";

const updateSchema = z.object({
  name: z.string().trim().max(120).optional().nullable(),
  status: z.enum(["active", "pending", "unsubscribed", "invalid"]).optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: "Non autorisé." }, { status: 401 });
  }

  const { id } = await context.params;
  const subId = Number(id);
  if (!Number.isInteger(subId) || subId <= 0) {
    return NextResponse.json({ ok: false, error: "Identifiant invalide." }, { status: 400 });
  }

  const body = await request.json().catch(() => null);
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message || "Données invalides." },
      { status: 400 }
    );
  }

  const [existing] = await db
    .select()
    .from(newsletterSubscribers)
    .where(eq(newsletterSubscribers.id, subId))
    .limit(1);

  if (!existing) {
    return NextResponse.json({ ok: false, error: "Abonné introuvable." }, { status: 404 });
  }

  const nextStatus = parsed.data.status ?? existing.status;
  const nextActive = nextStatus === "active";
  const unsubscribedAt =
    nextStatus === "unsubscribed"
      ? existing.unsubscribedAt ?? new Date()
      : nextStatus === "active"
      ? null
      : existing.unsubscribedAt;

  const [updated] = await db
    .update(newsletterSubscribers)
    .set({
      ...(parsed.data.name !== undefined
        ? { name: parsed.data.name?.trim() || null }
        : {}),
      status: nextStatus,
      active: nextActive,
      unsubscribedAt,
      lastInteractionAt: new Date(),
    })
    .where(eq(newsletterSubscribers.id, subId))
    .returning();

  return NextResponse.json({ ok: true, subscriber: updated });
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
  const subId = Number(id);
  if (!Number.isInteger(subId) || subId <= 0) {
    return NextResponse.json({ ok: false, error: "Identifiant invalide." }, { status: 400 });
  }

  await db
    .delete(newsletterSubscribers)
    .where(eq(newsletterSubscribers.id, subId));

  return NextResponse.json({ ok: true });
}
