import postgres from "postgres";

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is missing");
  }
  const sql = postgres(url);

  try {
    await sql`
      ALTER TABLE services
      ADD COLUMN IF NOT EXISTS content text NOT NULL DEFAULT '',
      ADD COLUMN IF NOT EXISTS benefits jsonb NOT NULL DEFAULT '[]'::jsonb,
      ADD COLUMN IF NOT EXISTS cover_image text,
      ADD COLUMN IF NOT EXISTS cover_alt text,
      ADD COLUMN IF NOT EXISTS cta_label varchar(120) DEFAULT 'Demander un devis',
      ADD COLUMN IF NOT EXISTS cta_href varchar(200) DEFAULT '/contact',
      ADD COLUMN IF NOT EXISTS seo_title varchar(220),
      ADD COLUMN IF NOT EXISTS seo_description text,
      ADD COLUMN IF NOT EXISTS updated_at timestamp NOT NULL DEFAULT now();
    `;

    await sql`
      ALTER TABLE projects
      ADD COLUMN IF NOT EXISTS content text NOT NULL DEFAULT '',
      ADD COLUMN IF NOT EXISTS gallery jsonb NOT NULL DEFAULT '[]'::jsonb,
      ADD COLUMN IF NOT EXISTS cover_alt text,
      ADD COLUMN IF NOT EXISTS status varchar(30) NOT NULL DEFAULT 'published',
      ADD COLUMN IF NOT EXISTS seo_title varchar(220),
      ADD COLUMN IF NOT EXISTS seo_description text,
      ADD COLUMN IF NOT EXISTS og_image text,
      ADD COLUMN IF NOT EXISTS updated_at timestamp NOT NULL DEFAULT now();
    `;

    await sql`
      ALTER TABLE articles
      ADD COLUMN IF NOT EXISTS tags jsonb NOT NULL DEFAULT '[]'::jsonb,
      ADD COLUMN IF NOT EXISTS cover_alt text,
      ADD COLUMN IF NOT EXISTS status varchar(30) NOT NULL DEFAULT 'published',
      ADD COLUMN IF NOT EXISTS scheduled_at timestamp,
      ADD COLUMN IF NOT EXISTS seo_title varchar(220),
      ADD COLUMN IF NOT EXISTS seo_description text,
      ADD COLUMN IF NOT EXISTS og_image text,
      ADD COLUMN IF NOT EXISTS canonical_url text,
      ADD COLUMN IF NOT EXISTS updated_at timestamp NOT NULL DEFAULT now();
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS media_assets (
        id serial PRIMARY KEY,
        filename varchar(255) NOT NULL,
        url text NOT NULL UNIQUE,
        mime_type varchar(120) NOT NULL DEFAULT 'image/jpeg',
        size_bytes integer NOT NULL DEFAULT 0,
        alt_text text NOT NULL DEFAULT '',
        caption text NOT NULL DEFAULT '',
        folder varchar(60) NOT NULL DEFAULT 'general',
        created_at timestamp NOT NULL DEFAULT now()
      );
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS site_settings (
        id serial PRIMARY KEY,
        key varchar(120) NOT NULL UNIQUE,
        value jsonb NOT NULL,
        updated_at timestamp NOT NULL DEFAULT now()
      );
    `;

    console.log("CMS schema migration completed safely.");
  } finally {
    await sql.end();
  }
}

main().catch((err) => {
  console.error("Migration error:", err);
  process.exit(1);
});
