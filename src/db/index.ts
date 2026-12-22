import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const connectionString = process.env.DATABASE_URL!;
const isLocalDb =
  connectionString.includes("localhost") ||
  connectionString.includes("127.0.0.1");

const globalForDb = globalThis as unknown as {
  conn: postgres.Sql | undefined;
};

const client =
  globalForDb.conn ??
  postgres(connectionString, {
    max: isLocalDb ? 5 : 2,
    idle_timeout: 15,
    connect_timeout: 15,
    prepare: false,
    ...(isLocalDb ? {} : { ssl: "require" }),
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.conn = client;
}

export const db = drizzle(client, { schema });
