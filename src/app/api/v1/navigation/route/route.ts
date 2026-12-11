import { NextResponse } from "next/server";
import { findShortestPath } from "@/server/lib/pathfinding";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const from = String(searchParams.get("from") ?? "entrance");
  const to = String(searchParams.get("to") ?? "coach_e1");
  const accessible = searchParams.get("accessible") === "true";

  const result = findShortestPath(from, to, accessible);
  return NextResponse.json({
    from,
    to,
    accessible,
    ...result,
  });
}