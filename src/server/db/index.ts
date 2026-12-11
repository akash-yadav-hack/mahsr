import "../load-env";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

const connectionString =
  process.env.DATABASE_URL ?? "postgresql://postgres:postgres@localhost:5432/mahsr_connect";

const globalForDb = globalThis as unknown as {
  __mahsrPool?: Pool;
};

export const pool =
  globalForDb.__mahsrPool ??
  new Pool({
    connectionString,
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.__mahsrPool = pool;
}

export const db = drizzle(pool, { schema });