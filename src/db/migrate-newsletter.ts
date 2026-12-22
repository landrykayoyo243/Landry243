import postgres from "postgres";

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL manquante dans .env");
  }
  const sql = postgres(url);
  try {
    await sql`
      ALTER TABLE newsletter_subscribers
        ADD COLUMN IF NOT EXISTS name varchar(120),
        ADD COLUMN IF NOT EXISTS status varchar(30) NOT NULL DEFAULT 'active',
        ADD COLUMN IF NOT EXISTS source varchar(60) NOT NULL DEFAULT 'site',
        ADD COLUMN IF NOT EXISTS unsubscribe_token varchar(120),
        ADD COLUMN IF NOT EXISTS last_interaction_at timestamp,
        ADD COLUMN IF NOT EXISTS unsubscribed_at timestamp
    `;

    await sql`
      UPDATE newsletter_subscribers
      SET status = CASE WHEN active = true THEN 'active' ELSE 'unsubscribed' END
      WHERE status IS NULL OR status = ''
    `;

    await sql`
      UPDATE newsletter_subscribers
      SET unsubscribe_token = md5(random()::text || clock_timestamp()::text || id::text)
      WHERE unsubscribe_token IS NULL
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS newsletter_campaigns (
        id serial PRIMARY KEY,
        name varchar(180) NOT NULL,
        subject varchar(240) NOT NULL,
        preheader varchar(260) NOT NULL DEFAULT '',
        content text NOT NULL DEFAULT '',
        sender_name varchar(140) NOT NULL DEFAULT 'Landry Kayoyo — Landry Net',
        sender_email varchar(180) NOT NULL DEFAULT '',
        reply_to varchar(180) NOT NULL DEFAULT '',
        audience varchar(40) NOT NULL DEFAULT 'active',
        status varchar(30) NOT NULL DEFAULT 'draft',
        scheduled_at timestamp,
        sent_at timestamp,
        total_recipients integer NOT NULL DEFAULT 0,
        sent_count integer NOT NULL DEFAULT 0,
        failed_count integer NOT NULL DEFAULT 0,
        last_error text,
        created_at timestamp NOT NULL DEFAULT now(),
        updated_at timestamp NOT NULL DEFAULT now()
      )
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS newsletter_delivery_logs (
        id serial PRIMARY KEY,
        campaign_id integer NOT NULL,
        subscriber_id integer,
        email varchar(180) NOT NULL,
        status varchar(30) NOT NULL,
        error text,
        sent_at timestamp NOT NULL DEFAULT now()
      )
    `;

    console.log("MIGRATION_OK");
  } finally {
    await sql.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
