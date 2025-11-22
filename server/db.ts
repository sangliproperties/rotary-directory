// server/db.ts
import { Pool } from "pg"; // ✅ use 'pg' for local Postgres
import { drizzle } from "drizzle-orm/node-postgres";
import * as schema from "@shared/schema";

if (!process.env.DATABASE_URL) {
  console.error(`
ERROR: DATABASE_URL is not set.
You must provide a PostgreSQL DATABASE_URL environment variable.
Example (replace values):
  DATABASE_URL=postgres://postgres:password@127.0.0.1:5432/rotarydb
`);
  throw new Error("DATABASE_URL must be set (see console output for example)");
}

// ✅ Use normal Postgres connection for local development
export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

export const db = drizzle(pool, { schema });
