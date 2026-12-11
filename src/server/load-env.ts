import path from "node:path";
import dotenv from "dotenv";

// Load local .env (standalone project)
dotenv.config();
dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });