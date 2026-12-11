import { NextResponse } from "next/server";
import { asc } from "drizzle-orm";
import { db } from "@/server/db";
import { stations } from "@/server/db/schema";

export async function GET() {
  try {
    const allStations = await db.select().from(stations).orderBy(asc(stations.sequenceOrder));
    return NextResponse.json({ stations: allStations });
  } catch (err) {
    console.error("Stations error:", err);
    return NextResponse.json({ error: "Failed to load stations" }, { status: 500 });
  }
}