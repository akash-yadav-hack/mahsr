import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/server/db";
import { schedules, trains } from "@/server/db/schema";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const originId = Number(searchParams.get("originId"));
    const destinationId = Number(searchParams.get("destinationId"));

    const conditions = [];
    if (!Number.isNaN(originId) && originId > 0) {
      conditions.push(eq(schedules.originStationId, originId));
    }
    if (!Number.isNaN(destinationId) && destinationId > 0) {
      conditions.push(eq(schedules.destinationStationId, destinationId));
    }

    const rows = await db
      .select({
        scheduleId: schedules.id,
        departureTime: schedules.departureTime,
        arrivalTime: schedules.arrivalTime,
        baseFareInr: schedules.baseFareInr,
        platformNumber: schedules.platformNumber,
        status: schedules.status,
        delayMinutes: schedules.delayMinutes,
        trainId: trains.id,
        trainNumber: trains.trainNumber,
        trainName: trains.name,
        trainType: trains.type,
        originStationId: schedules.originStationId,
        destinationStationId: schedules.destinationStationId,
      })
      .from(schedules)
      .innerJoin(trains, eq(schedules.trainId, trains.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined);

    return NextResponse.json({ schedules: rows });
  } catch (err) {
    console.error("Train search error:", err);
    return NextResponse.json({ error: "Failed to search trains" }, { status: 500 });
  }
}