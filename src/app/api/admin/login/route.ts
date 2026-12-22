import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { adminUsers } from "@/db/schema";
import { createSessionToken, SESSION_COOKIE_NAME } from "@/lib/auth";

const loginAttempts = new Map<string, { count: number; resetAt: number }>();
const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 5;

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return request.headers.get("x-real-ip") || "unknown";
}

function checkLoginRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || now > entry.resetAt) {
    loginAttempts.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return true;
  }
  if (entry.count >= MAX_ATTEMPTS) {
    return false;
  }
  entry.count += 1;
  return true;
}

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    if (!checkLoginRateLimit(ip)) {
      return NextResponse.json(
        {
          ok: false,
          error: "Trop de tentatives de connexion. Réessayez dans 15 minutes.",
        },
        { status: 429 }
      );
    }

    const { email, password } = await request.json();
    if (!email || !password) {
      return NextResponse.json(
        { ok: false, error: "E-mail et mot de passe requis." },
        { status: 400 }
      );
    }

    let [user] = await db
      .select()
      .from(adminUsers)
      .where(eq(adminUsers.email, String(email).trim().toLowerCase()))
      .limit(1);

    // Bootstrap automatique si la table admin_users est vide lors de la première connexion
    if (!user) {
      const anyAdmin = await db
        .select({ id: adminUsers.id })
        .from(adminUsers)
        .limit(1);
      const envEmail = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
      const envPass = process.env.ADMIN_PASSWORD || "";
      if (
        anyAdmin.length === 0 &&
        envEmail &&
        envPass &&
        String(email).trim().toLowerCase() === envEmail &&
        String(password) === envPass
      ) {
        const passwordHash = await bcrypt.hash(envPass, 10);
        const [created] = await db
          .insert(adminUsers)
          .values({
            email: envEmail,
            name: "Landry Kayoyo",
            passwordHash,
          })
          .returning();
        user = created;
      }
    }

    if (!user) {
      return NextResponse.json(
        { ok: false, error: "Identifiants incorrects." },
        { status: 401 }
      );
    }

    const valid = await bcrypt.compare(String(password), user.passwordHash);
    if (!valid) {
      return NextResponse.json(
        { ok: false, error: "Identifiants incorrects." },
        { status: 401 }
      );
    }

    loginAttempts.delete(ip);

    const token = await createSessionToken({
      userId: user.id,
      email: user.email,
      name: user.name,
    });

    const res = NextResponse.json({
      ok: true,
      user: { email: user.email, name: user.name },
    });

    const isHttps =
      request.url.startsWith("https://") ||
      request.headers.get("x-forwarded-proto") === "https";

    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttps,
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return res;
  } catch (err) {
    console.error("[API /admin/login] Error:", err);
    return NextResponse.json(
      { ok: false, error: "Erreur de connexion." },
      { status: 500 }
    );
  }
}
