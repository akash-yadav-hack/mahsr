import type { NextConfig } from "next";
import path from "node:path";
import dotenv from "dotenv";

// Load monorepo root env so NEXT_PUBLIC_* vars are available when running from apps/web
dotenv.config({ path: path.resolve(process.cwd(), "../../.env") });
dotenv.config({ path: path.resolve(process.cwd(), "../.env") });
dotenv.config();

const nextConfig: NextConfig = {
  transpilePackages: ["@mahsr/shared"],
};

export default nextConfig;