import { Router } from "express";
import { asc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "../../db";
import { schedules, stations, trains } from "../../db/schema";
import { validateBody } from "../../middleware/validate";

const router = Router();

const askSchema = z.object({
  question: z.string().min(2),
});

router.post("/ask", validateBody(askSchema), async (req, res) => {
  try {
    const q = String(req.body.question).toLowerCase();

    if (q.includes("station") || q.includes("corridor") || q.includes("stop")) {
      const allStations = await db.select().from(stations).orderBy(asc(stations.sequenceOrder));
      const names = allStations.map((s) => `${s.name} (${s.code})`).join(", ");
      res.json({
        answer: `The Mumbai–Ahmedabad High-Speed Rail corridor includes: ${names}.`,
        source: "database:stations",
      });
      return;
    }

    if (q.includes("train") || q.includes("schedule") || q.includes("fare") || q.includes("time")) {
      const rows = await db
        .select({
          trainNumber: trains.trainNumber,
          trainName: trains.name,
          departureTime: schedules.departureTime,
          arrivalTime: schedules.arrivalTime,
          baseFareInr: schedules.baseFareInr,
        })
        .from(schedules)
        .innerJoin(trains, eq(schedules.trainId, trains.id));

      const summary = rows
        .map(
          (r) =>
            `${r.trainNumber} (${r.trainName}): ${r.departureTime}–${r.arrivalTime}, ₹${r.baseFareInr}`
        )
        .join(" | ");

      res.json({
        answer: summary || "No schedules are currently loaded.",
        source: "database:schedules",
      });
      return;
    }

    if (q.includes("qr") || q.includes("pass") || q.includes("ticket")) {
      res.json({
        answer:
          "Open 'Journey Twin QR' from the sidebar to view your QR-based demo pass and save it offline using IndexedDB.",
        source: "rule:pass",
      });
      return;
    }

    if (q.includes("wheelchair") || q.includes("assist") || q.includes("help")) {
      res.json({
        answer:
          "You can request wheelchair, senior citizen, staff, or emergency support anytime from the 'Assistance' page.",
        source: "rule:assistance",
      });
      return;
    }

    if (q.includes("food") || q.includes("meal") || q.includes("eat")) {
      res.json({
        answer:
          "Visit 'Food Ordering' in the sidebar to browse station and onboard menus and get meals delivered to your coach and seat.",
        source: "rule:food",
      });
      return;
    }

    res.json({
      answer:
        "I can help with MAHSR train schedules, corridor stations, QR digital passes, Coach Compass navigation, food ordering, and passenger assistance. Try asking about 'stations' or 'train schedules'!",
      source: "rule:fallback",
    });
  } catch (err) {
    console.error("Copilot error:", err);
    res.status(500).json({ error: "Failed to process question" });
  }
});

export default router;
