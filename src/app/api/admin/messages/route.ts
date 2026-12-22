import { NextResponse } from "next/server";
import { desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { contactMessages, contactReplies } from "@/db/schema";
import { getAdminSession } from "@/lib/auth";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }
  const rows = await db
    .select()
    .from(contactMessages)
    .orderBy(desc(contactMessages.createdAt));

  const statsMap = new Map<number, { count: number; lastReplyAt: string | null }>();
  try {
    const replyStats = await db
      .select({
        messageId: contactReplies.messageId,
        count: sql<number>`count(*)::int`,
        lastReplyAt: sql<Date | null>`max(${contactReplies.createdAt})`,
      })
      .from(contactReplies)
      .groupBy(contactReplies.messageId);

    for (const s of replyStats) {
      statsMap.set(s.messageId, {
        count: Number(s.count) || 0,
        lastReplyAt: s.lastReplyAt ? new Date(s.lastReplyAt).toISOString() : null,
      });
    }
  } catch {
    // Table may not exist yet before the first reply is sent
  }

  return NextResponse.json({
    messages: rows.map((m) => {
      const stat = statsMap.get(m.id);
      return {
        ...m,
        createdAt: m.createdAt.toISOString(),
        replyCount: stat?.count ?? 0,
        lastReplyAt: stat?.lastReplyAt ?? null,
      };
    }),
  });
}

export async function PATCH(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }
  const { id, status } = await request.json();
  if (!id || !["new", "read", "replied", "archived"].includes(status)) {
    return NextResponse.json({ error: "Paramètres invalides" }, { status: 400 });
  }
  await db
    .update(contactMessages)
    .set({ status })
    .where(eq(contactMessages.id, Number(id)));
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const id = Number(searchParams.get("id"));
  if (!id) {
    return NextResponse.json({ error: "ID requis" }, { status: 400 });
  }
  try {
    await db.delete(contactReplies).where(eq(contactReplies.messageId, id));
  } catch {
    // Table may not exist yet if no reply has been sent
  }
  await db.delete(contactMessages).where(eq(contactMessages.id, id));
  return NextResponse.json({ ok: true });
}
