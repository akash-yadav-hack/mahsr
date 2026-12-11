import "dotenv/config";
import { defineConfig } from "drizzle-kit";
import path from "node:path";
import dotenv from "dotenv";

// Load app-local .env first, then fall back to monorepo root .env
dotenv.config();
dotenv.config({ path: path.resolve(process.cwd(), "../../.env") });
dotenv.config({ path: path.resolve(process.cwd(), "../.env") });

export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL ?? "postgresql://postgres:postgres@localhost:5432/mahsr_connect",
  },
});