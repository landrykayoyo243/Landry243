import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { siteProfile, siteSettings } from "@/db/schema";
import { getAdminSession } from "@/lib/auth";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }

  const [profiles, settingsRows] = await Promise.all([
    db.select().from(siteProfile).limit(1),
    db.select().from(siteSettings),
  ]);

  const settingsMap: Record<string, unknown> = {};
  for (const row of settingsRows) {
    settingsMap[row.key] = row.value;
  }

  return NextResponse.json({
    profile: profiles[0] ?? null,
    settings: settingsMap,
  });
}

export async function PATCH(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }

  try {
    const body = await request.json();

    if (body.section === "profile" && body.profile) {
      const p = body.profile;
      const existing = await db.select().from(siteProfile).limit(1);
      if (existing.length > 0) {
        await db
          .update(siteProfile)
          .set({
            name: String(p.name || existing[0].name),
            fullName: String(p.fullName || existing[0].fullName),
            brandName: String(p.brandName || existing[0].brandName),
            title: String(p.title || existing[0].title),
            headline: String(p.headline || existing[0].headline),
            bio: String(p.bio || existing[0].bio),
            email: String(p.email || existing[0].email),
            phone: String(p.phone || existing[0].phone),
            whatsappNumber: String(p.whatsappNumber || existing[0].whatsappNumber),
            location: String(p.location || existing[0].location),
            linkedinUrl: String(p.linkedinUrl || existing[0].linkedinUrl),
            youtubeUrl: String(p.youtubeUrl || existing[0].youtubeUrl),
            xUrl: String(p.xUrl || existing[0].xUrl),
            facebookUrl: String(p.facebookUrl || existing[0].facebookUrl),
            availabilityStatus: String(p.availabilityStatus || existing[0].availabilityStatus),
            heroImageUrl: String(p.heroImageUrl || existing[0].heroImageUrl),
            portraitImageUrl: String(p.portraitImageUrl || existing[0].portraitImageUrl),
            updatedAt: new Date(),
          })
          .where(eq(siteProfile.id, existing[0].id));
      }
    }

    if (body.section === "setting" && body.key && body.value) {
      const existing = await db
        .select()
        .from(siteSettings)
        .where(eq(siteSettings.key, String(body.key)))
        .limit(1);

      if (existing.length > 0) {
        await db
          .update(siteSettings)
          .set({ value: body.value, updatedAt: new Date() })
          .where(eq(siteSettings.id, existing[0].id));
      } else {
        await db.insert(siteSettings).values({
          key: String(body.key),
          value: body.value,
        });
      }
    }

    revalidateTag("site-profile");
    revalidatePath("/");
    revalidatePath("/a-propos");
    revalidatePath("/contact");

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[API /admin/settings PATCH]:", err);
    return NextResponse.json(
      { error: "Erreur lors de la sauvegarde des paramètres." },
      { status: 500 }
    );
  }
}
