import { Router } from "express";
import { eq, desc } from "drizzle-orm";
import { db } from "../../db";
import { bookings, notifications } from "../../db/schema";
import { requireAuth, type AuthenticatedRequest } from "../../middleware/auth";

const router = Router();

router.get("/", requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const userId = req.user!.id;

    const userBookings = await db
      .select()
      .from(bookings)
      .where(eq(bookings.userId, userId))
      .orderBy(desc(bookings.createdAt));

    const userNotifications = await db
      .select()
      .from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt))
      .limit(5);

    const upcomingBooking = userBookings.find((b) => b.status === "confirmed") ?? null;

    res.json({
      upcomingBooking,
      stats: {
        total: userBookings.length,
        confirmed: userBookings.filter((b) => b.status === "confirmed").length,
        completed: userBookings.filter((b) => b.status === "completed").length,
        cancelled: userBookings.filter((b) => b.status === "cancelled").length,
      },
      notifications: userNotifications,
    });
  } catch (err) {
    console.error("Dashboard error:", err);
    res.status(500).json({ error: "Failed to load dashboard" });
  }
});

export default router;
