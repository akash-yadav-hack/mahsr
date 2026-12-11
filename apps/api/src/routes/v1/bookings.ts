import { Router } from "express";
import { and, desc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "../../db";
import { bookings, schedules } from "../../db/schema";
import { requireAuth, type AuthenticatedRequest } from "../../middleware/auth";
import { validateBody } from "../../middleware/validate";

const router = Router();

const createBookingSchema = z.object({
  scheduleId: z.number().int().positive(),
  coachId: z.number().int().positive(),
  seatId: z.number().int().positive(),
  journeyDate: z.string().min(8),
  passengerName: z.string().min(2),
  passengerAge: z.number().int().min(1).max(120),
});

router.get("/", requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const userBookings = await db
      .select()
      .from(bookings)
      .where(eq(bookings.userId, req.user!.id))
      .orderBy(desc(bookings.createdAt));

    res.json({ bookings: userBookings });
  } catch (err) {
    console.error("Get bookings error:", err);
    res.status(500).json({ error: "Failed to load bookings" });
  }
});

router.post(
  "/",
  requireAuth,
  validateBody(createBookingSchema),
  async (req: AuthenticatedRequest, res) => {
    try {
      const { scheduleId, coachId, seatId, journeyDate, passengerName, passengerAge } = req.body;

      const [schedule] = await db
        .select()
        .from(schedules)
        .where(eq(schedules.id, scheduleId))
        .limit(1);

      if (!schedule) {
        res.status(404).json({ error: "Schedule not found" });
        return;
      }

      const pnr = `MAHSR-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
      const qrPayload = JSON.stringify({
        pnr,
        scheduleId,
        coachId,
        seatId,
        journeyDate,
        passengerName,
      });

      const [created] = await db
        .insert(bookings)
        .values({
          pnr,
          userId: req.user!.id,
          scheduleId,
          coachId,
          seatId,
          journeyDate,
          passengerName,
          passengerAge,
          farePaidInr: schedule.baseFareInr,
          status: "confirmed",
          qrPayload,
        })
        .returning();

      res.status(201).json({ booking: created });
    } catch (err) {
      console.error("Create booking error:", err);
      res.status(500).json({ error: "Failed to create booking" });
    }
  }
);

router.patch("/:id/cancel", requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const bookingId = Number(req.params.id);
    const [updated] = await db
      .update(bookings)
      .set({ status: "cancelled" })
      .where(and(eq(bookings.id, bookingId), eq(bookings.userId, req.user!.id)))
      .returning();

    if (!updated) {
      res.status(404).json({ error: "Booking not found" });
      return;
    }

    res.json({ booking: updated });
  } catch (err) {
    console.error("Cancel booking error:", err);
    res.status(500).json({ error: "Failed to cancel booking" });
  }
});

router.post("/verify-qr", async (req, res) => {
  try {
    const { pnr } = req.body as { pnr?: string };
    if (!pnr) {
      res.status(400).json({ valid: false, error: "PNR is required" });
      return;
    }

    const [booking] = await db.select().from(bookings).where(eq(bookings.pnr, pnr)).limit(1);
    if (!booking || booking.status !== "confirmed") {
      res.json({ valid: false, status: booking?.status ?? "not_found" });
      return;
    }

    res.json({
      valid: true,
      booking: {
        pnr: booking.pnr,
        passengerName: booking.passengerName,
        journeyDate: booking.journeyDate,
        status: booking.status,
      },
    });
  } catch (err) {
    console.error("Verify QR error:", err);
    res.status(500).json({ error: "Failed to verify pass" });
  }
});

export default router;
