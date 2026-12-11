import { NextResponse } from "next/server";
import { and, desc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/server/db";
import { bookings, schedules } from "@/server/db/schema";
import { isAuthError, requireAuthUser } from "@/server/lib/auth-guard";

const createBookingSchema = z.object({
  scheduleId: z.number().int().positive(),
  coachId: z.number().int().positive(),
  seatId: z.number().int().positive(),
  journeyDate: z.string().min(8),
  passengerName: z.string().min(2),
  passengerAge: z.number().int().min(1).max(120),
});

export async function GET(request: Request) {
  const userOrRes = await requireAuthUser(request);
  if (isAuthError(userOrRes)) return userOrRes;

  try {
    const userBookings = await db
      .select()
      .from(bookings)
      .where(eq(bookings.userId, userOrRes.id))
      .orderBy(desc(bookings.createdAt));

    return NextResponse.json({ bookings: userBookings });
  } catch (err) {
    console.error("Get bookings error:", err);
    return NextResponse.json({ error: "Failed to load bookings" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const userOrRes = await requireAuthUser(request);
  if (isAuthError(userOrRes)) return userOrRes;

  try {
    const body = await request.json();
    const parsed = createBookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request", details: parsed.error.flatten() }, { status: 400 });
    }

    const { scheduleId, coachId, seatId, journeyDate, passengerName, passengerAge } = parsed.data;

    const [schedule] = await db.select().from(schedules).where(eq(schedules.id, scheduleId)).limit(1);
    if (!schedule) {
      return NextResponse.json({ error: "Schedule not found" }, { status: 404 });
    }

    const pnr = `MAHSR-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
    const qrPayload = JSON.stringify({ pnr, scheduleId, coachId, seatId, journeyDate, passengerName });

    const [created] = await db
      .insert(bookings)
      .values({
        pnr,
        userId: userOrRes.id,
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

    return NextResponse.json({ booking: created }, { status: 201 });
  } catch (err) {
    console.error("Create booking error:", err);
    return NextResponse.json({ error: "Failed to create booking" }, { status: 500 });
  }
}