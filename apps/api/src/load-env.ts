import path from "node:path";
import dotenv from "dotenv";

// Load app-local .env first, then fall back to monorepo root .env
dotenv.config();
dotenv.config({ path: path.resolve(process.cwd(), "../../.env") });
dotenv.config({ path: path.resolve(process.cwd(), "../.env") });