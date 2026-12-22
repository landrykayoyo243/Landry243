import { execSync } from "node:child_process";
import postgres from "postgres";

async function runMigrationsAndBucket() {
  const databaseUrl = process.env.DATABASE_URL?.trim();
  if (!databaseUrl) {
    console.log("ℹ [vercel-build] DATABASE_URL absent, étape DB ignorée.");
  } else {
    try {
      const isLocal =
        databaseUrl.includes("localhost") || databaseUrl.includes("127.0.0.1");
      const sql = postgres(databaseUrl, {
        max: 1,
        connect_timeout: 10,
        prepare: false,
        ...(isLocal ? {} : { ssl: "require" }),
      });

      await sql`
        ALTER TABLE IF EXISTS newsletter_subscribers
          ADD COLUMN IF NOT EXISTS name varchar(120),
          ADD COLUMN IF NOT EXISTS status varchar(30) NOT NULL DEFAULT 'active',
          ADD COLUMN IF NOT EXISTS source varchar(60) NOT NULL DEFAULT 'site',
          ADD COLUMN IF NOT EXISTS unsubscribe_token varchar(120),
          ADD COLUMN IF NOT EXISTS last_interaction_at timestamp,
          ADD COLUMN IF NOT EXISTS unsubscribed_at timestamp
      `;
      await sql.end();

      execSync("node ./node_modules/drizzle-kit/bin.cjs push --force", {
        stdio: "inherit",
      });
      console.log("✓ [vercel-build] Schéma PostgreSQL synchronisé.");
    } catch (err) {
      console.warn(
        "⚠ [vercel-build] Migration DB non bloquante ignorée:",
        err instanceof Error ? err.message : err
      );
    }
  }

  const rawUrl = process.env.SUPABASE_URL?.trim() || "";
  const baseUrl = rawUrl.replace(/\/rest\/v1\/?$/i, "").replace(/\/+$/, "");
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || "";
  const bucket = process.env.SUPABASE_STORAGE_BUCKET?.trim() || "media";

  if (baseUrl && serviceKey) {
    try {
      const headers = {
        Authorization: `Bearer ${serviceKey}`,
        apikey: serviceKey,
        "Content-Type": "application/json",
      };
      const checkRes = await fetch(`${baseUrl}/storage/v1/bucket/${bucket}`, {
        method: "GET",
        headers,
      });
      if (!checkRes.ok) {
        await fetch(`${baseUrl}/storage/v1/bucket`, {
          method: "POST",
          headers,
          body: JSON.stringify({
            id: bucket,
            name: bucket,
            public: true,
            file_size_limit: 5 * 1024 * 1024,
            allowed_mime_types: [
              "image/jpeg",
              "image/png",
              "image/webp",
              "image/gif",
              "image/svg+xml",
            ],
          }),
        });
        console.log(`✓ [vercel-build] Bucket public "${bucket}" créé.`);
      } else {
        console.log(`✓ [vercel-build] Bucket public "${bucket}" prêt.`);
      }
    } catch (err) {
      console.warn(
        "⚠ [vercel-build] Vérification bucket non bloquante ignorée:",
        err instanceof Error ? err.message : err
      );
    }
  }
}

async function main() {
  await runMigrationsAndBucket();
  console.log("▶ [vercel-build] Lancement de next build...");
  execSync("npx next build", { stdio: "inherit" });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
