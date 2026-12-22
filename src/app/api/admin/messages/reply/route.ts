import { NextResponse } from "next/server";
import { asc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { contactMessages, contactReplies } from "@/db/schema";
import { getAdminSession } from "@/lib/auth";
import { sendContactReply } from "@/lib/mailer";

let tableEnsured = false;

async function ensureContactRepliesTable() {
  if (tableEnsured) return;
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS contact_replies (
      id serial PRIMARY KEY,
      message_id integer NOT NULL,
      subject varchar(240) NOT NULL,
      body text NOT NULL,
      sent_by varchar(180) NOT NULL,
      email_sent boolean NOT NULL DEFAULT false,
      error text,
      created_at timestamp NOT NULL DEFAULT now()
    )
  `);
  tableEnsured = true;
}

export async function GET(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const messageId = Number(searchParams.get("messageId"));
  if (!messageId || Number.isNaN(messageId)) {
    return NextResponse.json({ error: "messageId requis" }, { status: 400 });
  }

  try {
    await ensureContactRepliesTable();
    const rows = await db
      .select()
      .from(contactReplies)
      .where(eq(contactReplies.messageId, messageId))
      .orderBy(asc(contactReplies.createdAt));

    return NextResponse.json({
      replies: rows.map((r) => ({
        ...r,
        createdAt: r.createdAt.toISOString(),
      })),
    });
  } catch (err) {
    console.error("[API messages/reply GET]", err);
    return NextResponse.json({ replies: [] });
  }
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }

  let body: { messageId?: number; subject?: string; body?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Requête JSON invalide" }, { status: 400 });
  }

  const messageId = Number(body.messageId);
  const replyBody = (body.body || "").trim();
  const rawSubject = (body.subject || "").trim();

  if (!messageId || Number.isNaN(messageId) || !replyBody) {
    return NextResponse.json(
      { error: "Le message et le contenu de la réponse sont obligatoires." },
      { status: 400 }
    );
  }

  const [original] = await db
    .select()
    .from(contactMessages)
    .where(eq(contactMessages.id, messageId))
    .limit(1);

  if (!original) {
    return NextResponse.json(
      { error: "Message introuvable." },
      { status: 404 }
    );
  }

  const subject =
    rawSubject ||
    (original.subject.toLowerCase().startsWith("re:")
      ? original.subject
      : `Re: ${original.subject}`);

  const mailResult = await sendContactReply({
    toEmail: original.email,
    toName: original.fullName,
    subject,
    replyBody,
    originalSubject: original.subject,
    originalMessage: original.message,
    threadId: original.id,
  });

  await ensureContactRepliesTable();

  const [saved] = await db
    .insert(contactReplies)
    .values({
      messageId: original.id,
      subject,
      body: replyBody,
      sentBy: session.email,
      emailSent: mailResult.sent,
      error: mailResult.error ?? null,
    })
    .returning();

  if (mailResult.sent) {
    await db
      .update(contactMessages)
      .set({ status: "replied" })
      .where(eq(contactMessages.id, original.id));
  }

  return NextResponse.json(
    {
      ok: mailResult.sent,
      reply: {
        ...saved,
        createdAt: saved.createdAt.toISOString(),
      },
      statusUpdated: mailResult.sent,
      error: mailResult.error,
    },
    { status: mailResult.sent ? 200 : 502 }
  );
}

export async function PATCH(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }

  let body: { replyId?: number };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Requête JSON invalide" }, { status: 400 });
  }

  const replyId = Number(body.replyId);
  if (!replyId || Number.isNaN(replyId)) {
    return NextResponse.json({ error: "replyId requis." }, { status: 400 });
  }

  await ensureContactRepliesTable();

  const [existing] = await db
    .select()
    .from(contactReplies)
    .where(eq(contactReplies.id, replyId))
    .limit(1);

  if (!existing) {
    return NextResponse.json({ error: "Réponse introuvable." }, { status: 404 });
  }

  const [original] = await db
    .select()
    .from(contactMessages)
    .where(eq(contactMessages.id, existing.messageId))
    .limit(1);

  if (!original) {
    return NextResponse.json(
      { error: "Message original introuvable." },
      { status: 404 }
    );
  }

  const mailResult = await sendContactReply({
    toEmail: original.email,
    toName: original.fullName,
    subject: existing.subject,
    replyBody: existing.body,
    originalSubject: original.subject,
    originalMessage: original.message,
    threadId: original.id,
    replySequence: existing.id,
  });

  const [updated] = await db
    .update(contactReplies)
    .set({
      emailSent: mailResult.sent,
      error: mailResult.error ?? null,
    })
    .where(eq(contactReplies.id, existing.id))
    .returning();

  if (mailResult.sent) {
    await db
      .update(contactMessages)
      .set({ status: "replied" })
      .where(eq(contactMessages.id, original.id));
  }

  return NextResponse.json(
    {
      ok: mailResult.sent,
      reply: {
        ...updated,
        createdAt: updated.createdAt.toISOString(),
      },
      statusUpdated: mailResult.sent,
      error: mailResult.error,
    },
    { status: mailResult.sent ? 200 : 502 }
  );
}
