import type { NextConfig } from "next";
import dotenv from "dotenv";

// Load local .env for Next config/runtime env bootstrapping
dotenv.config();

const nextConfig: NextConfig = {};

export default nextConfig;