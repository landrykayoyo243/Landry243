import { NextResponse } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { contactMessages } from "@/db/schema";
import { sendContactNotification } from "@/lib/mailer";

const contactSchema = z.object({
  fullName: z.string().trim().min(2, "Nom requis (2 caractères minimum).").max(140),
  email: z.string().trim().email("Adresse e-mail invalide.").max(180),
  organization: z.string().trim().max(160).optional().nullable(),
  serviceType: z.string().trim().min(2, "Sélectionnez un domaine.").max(100),
  subject: z.string().trim().min(3, "Objet requis (3 caractères minimum).").max(200),
  message: z.string().trim().min(10, "Message trop court (10 caractères minimum).").max(4000),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = contactSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message || "Données invalides.",
        },
        { status: 400 }
      );
    }

    const data = parsed.data;

    const [inserted] = await db
      .insert(contactMessages)
      .values({
        fullName: data.fullName,
        email: data.email,
        organization: data.organization || null,
        serviceType: data.serviceType,
        subject: data.subject,
        message: data.message,
        status: "new",
        emailSent: false,
      })
      .returning({ id: contactMessages.id });

    const mailResult = await sendContactNotification({
      fullName: data.fullName,
      email: data.email,
      organization: data.organization,
      serviceType: data.serviceType,
      subject: data.subject,
      message: data.message,
    });

    if (mailResult.sent) {
      await db
        .update(contactMessages)
        .set({ emailSent: true })
        .where(eq(contactMessages.id, inserted.id));
    }

    return NextResponse.json({
      ok: true,
      id: inserted.id,
      emailSent: mailResult.sent,
    });
  } catch (err) {
    console.error("[API /contact] Error:", err);
    return NextResponse.json(
      { ok: false, error: "Impossible d'enregistrer votre message pour le moment." },
      { status: 500 }
    );
  }
}
