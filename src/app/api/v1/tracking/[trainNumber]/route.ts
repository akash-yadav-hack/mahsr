import { NextResponse } from "next/server";
import { asc } from "drizzle-orm";
import { db } from "@/server/db";
import { stations } from "@/server/db/schema";

export async function GET(_request: Request, ctx: { params: Promise<{ trainNumber: string }> }) {
  try {
    const { trainNumber } = await ctx.params;
    const allStations = await db.select().from(stations).orderBy(asc(stations.sequenceOrder));

    // Simulated live position near Surat (or midpoint of corridor)
    const currentLat = 21.2049 + (Math.random() - 0.5) * 0.05;
    const currentLng = 72.8411 + (Math.random() - 0.5) * 0.05;

    return NextResponse.json({
      trainNumber,
      status: "on_time",
      speedKmh: 312,
      delayMinutes: 0,
      currentLocation: {
        lat: currentLat,
        lng: currentLng,
      },
      nextStation: allStations[3]?.name ?? "Surat",
      eta: "10:25",
      alerts: [
        {
          id: "alert-1",
          type: "platform",
          message: `${trainNumber} arriving at Platform 2`,
        },
      ],
      stations: allStations,
    });
  } catch (err) {
    console.error("Tracking error:", err);
    return NextResponse.json({ error: "Failed to load train tracking" }, { status: 500 });
  }
}