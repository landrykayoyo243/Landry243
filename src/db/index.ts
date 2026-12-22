import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const rawConnectionString = process.env.DATABASE_URL!;
const isLocalDb =
  rawConnectionString.includes("localhost") ||
  rawConnectionString.includes("127.0.0.1");

// Sur Vercel (serverless), le mode Session (:5432) est limité à 15 clients.
// On bascule automatiquement sur le Transaction Pooler (:6543) avec prepare: false.
const connectionString =
  !isLocalDb && rawConnectionString.includes("pooler.supabase.com:5432")
    ? rawConnectionString.replace("pooler.supabase.com:5432", "pooler.supabase.com:6543")
    : rawConnectionString;

const globalForDb = globalThis as unknown as {
  conn: postgres.Sql | undefined;
};

const client =
  globalForDb.conn ??
  postgres(connectionString, {
    max: isLocalDb ? 5 : 1,
    idle_timeout: 5,
    connect_timeout: 15,
    prepare: false,
    ...(isLocalDb ? {} : { ssl: "require" }),
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.conn = client;
}

export const db = drizzle(client, { schema });
