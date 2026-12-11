import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/server/db";
import { bookings, notifications } from "@/server/db/schema";
import { isAuthError, requireAuthUser } from "@/server/lib/auth-guard";

export async function GET(request: Request) {
  const userOrRes = await requireAuthUser(request);
  if (isAuthError(userOrRes)) return userOrRes;

  try {
    const userId = userOrRes.id;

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

    return NextResponse.json({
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
    return NextResponse.json({ error: "Failed to load dashboard" }, { status: 500 });
  }
}