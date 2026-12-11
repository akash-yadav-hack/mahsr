import { NextResponse } from "next/server";
import { APP_NAME } from "@/lib/shared";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    service: `${APP_NAME} API`,
    timestamp: new Date().toISOString(),
  });
}