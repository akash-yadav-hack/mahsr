import { Router } from "express";
import { asc, eq, and } from "drizzle-orm";
import { db } from "../../db";
import { coaches, schedules, seats, stations, trains } from "../../db/schema";

const router = Router();

router.get("/stations", async (_req, res) => {
  try {
    const allStations = await db.select().from(stations).orderBy(asc(stations.sequenceOrder));
    res.json({ stations: allStations });
  } catch (err) {
    console.error("Stations error:", err);
    res.status(500).json({ error: "Failed to load stations" });
  }
});

router.get("/search", async (req, res) => {
  try {
    const originId = Number(req.query.originId);
    const destinationId = Number(req.query.destinationId);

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

    res.json({ schedules: rows });
  } catch (err) {
    console.error("Train search error:", err);
    res.status(500).json({ error: "Failed to search trains" });
  }
});

router.get("/:trainId/coaches", async (req, res) => {
  try {
    const trainId = Number(req.params.trainId);
    const trainCoaches = await db.select().from(coaches).where(eq(coaches.trainId, trainId));

    const result = await Promise.all(
      trainCoaches.map(async (coach) => {
        const coachSeats = await db.select().from(seats).where(eq(seats.coachId, coach.id));
        return { ...coach, seats: coachSeats };
      })
    );

    res.json({ coaches: result });
  } catch (err) {
    console.error("Coaches error:", err);
    res.status(500).json({ error: "Failed to load coaches" });
  }
});

export default router;
